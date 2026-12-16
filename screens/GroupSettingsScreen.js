/**
 * GroupSettingsScreen.js
 * „Group settings“ (Change add-group-management), geöffnet über das Zahnrad im Kopf einer Gruppe.
 * Admins ändern Name, Icon und Währung (Währung nur ohne Ausgaben), entfernen Mitglieder mit Saldo 0
 * und löschen die Gruppe. Alle können Leute einladen und die Gruppe mit Saldo 0 verlassen.
 * Die Regeln stehen in logic/groupSettings.js; die Datenbank prüft sie noch einmal.
 * remove-export-and-invite-card: Mitglieder ohne Admin-Rolle sehen den Hinweis, dass nur der Admin
 * Name, Icon und Währung ändern kann.
 * Spec: openspec/specs/group-management/spec.md
 */
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import GroupIcon from '../components/GroupIcon';
import MemberAvatar from '../components/MemberAvatar';
import NotFoundState from '../components/NotFoundState';
import PrimaryButton from '../components/PrimaryButton';
import {
  useCurrentUser,
  useExpenseActions,
  useGroup,
  usePeople,
} from '../store/ExpenseStore';
import {
  ADMIN_ONLY,
  CURRENCY_LOCKED,
  MAX_GROUP_NAME,
  canChangeCurrency,
  groupBalances,
  isAdmin,
  leaving,
  memberRemoval,
  validateGroupName,
} from '../logic/groupSettings';
import { formatMoney } from '../logic/formatMoney';
import { CURRENCIES, GROUP_ICONS, getCurrency } from '../theme/groupIcons';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import { aboveTabBar } from '../theme/layout';
import useStatusBarStyle from '../components/useStatusBarStyle';

function confirm(title, message, action, onConfirm) {
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}

export default function GroupSettingsScreen({ navigation, route }) {
  useStatusBarStyle('dark');
  const insets = useSafeAreaInsets();
  const group = useGroup(route.params?.groupId);
  const people = usePeople();
  const currentUser = useCurrentUser();
  const actions = useExpenseActions();

  const [name, setName] = useState(group?.name ?? '');
  const [icon, setIcon] = useState(group?.icon ?? 'sun');
  const [currency, setCurrency] = useState(group?.currency ?? 'EUR');
  const [choosingCurrency, setChoosingCurrency] = useState(false);
  const [nameError, setNameError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(false);

  // Nach dem Neuladen (z. B. Umbenennen durch jemand anderen) die Felder angleichen.
  useEffect(() => {
    if (!group) return;
    setName(group.name);
    setIcon(group.icon);
    setCurrency(group.currency);
  }, [group?.name, group?.icon, group?.currency]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!group) {
    if (left) return <View style={styles.safe} />;
    return <NotFoundState message="Group not found" onBack={() => navigation.goBack()} />;
  }

  const admin = isAdmin(group, currentUser.id);
  const currencyChangeable = admin && canChangeCurrency(group);
  const balances = groupBalances(group);
  const leave = leaving(group, currentUser.id);
  const changed = name.trim() !== group.name || icon !== group.icon || currency !== group.currency;

  const run = async (title, work) => {
    setBusy(true);
    try {
      await work();
    } catch (e) {
      Alert.alert(title, e.message);
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    const error = validateGroupName(name);
    setNameError(error);
    if (error) return;
    run('Could not save the group', () => actions.updateGroup(group.id, { name, icon, currency }));
  };

  const removeMember = (memberId) => {
    const memberName = people[memberId]?.name ?? 'this member';
    confirm(`Remove ${memberName}?`, `${memberName} will no longer see this group.`, 'Remove', () =>
      run('Could not remove the member', () => actions.removeMember(group.id, memberId)),
    );
  };

  const leaveGroup = () => {
    confirm(`Leave ${group.name}?`, 'You can join again with the group code.', 'Leave', () =>
      run('Could not leave the group', async () => {
        await actions.leaveGroup(group.id);
        setLeft(true);
        navigation.popToTop();
      }),
    );
  };

  const deleteGroup = () => {
    confirm(
      `Delete ${group.name}?`,
      'All expenses and payments are deleted for everyone.',
      'Delete',
      () =>
        run('Could not delete the group', async () => {
          await actions.deleteGroup(group.id);
          setLeft(true);
          navigation.popToTop();
        }),
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Feather name="chevron-left" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.titleBlock}>
          <Text style={styles.screenTitle}>Group settings</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {group.name}
          </Text>
        </View>
        <View style={styles.backPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: aboveTabBar(insets.bottom) + spacing.l }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.nameRow}>
          <View style={styles.preview} accessibilityLabel={`Icon ${icon}`}>
            <GroupIcon icon={icon} size={28} />
          </View>
          <View style={styles.nameBox}>
            <Text style={styles.fieldLabel}>Group name</Text>
            {admin ? (
              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setNameError(null);
                }}
                maxLength={MAX_GROUP_NAME}
                accessibilityLabel="Group name"
              />
            ) : (
              <Text style={styles.nameInput}>{group.name}</Text>
            )}
          </View>
        </View>
        {nameError && <Text style={styles.error}>{nameError}</Text>}
        {!admin && <Text style={styles.hint}>{ADMIN_ONLY}</Text>}

        {admin && (
          <>
            <Text style={styles.section}>ICON</Text>
            <View style={styles.icons}>
              {GROUP_ICONS.map((option) => {
                const selected = option.id === icon;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setIcon(option.id)}
                    style={[styles.iconOption, selected && styles.iconSelected]}
                    accessibilityRole="button"
                    accessibilityLabel={`${option.label} icon`}
                    accessibilityState={{ selected }}
                  >
                    <GroupIcon
                      icon={option.id}
                      size={22}
                      color={selected ? colors.primary : colors.textSecondary}
                    />
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        <Text style={styles.section}>CURRENCY</Text>
        <Pressable
          style={styles.field}
          onPress={() => setChoosingCurrency((open) => !open)}
          disabled={!currencyChangeable}
          accessibilityRole={currencyChangeable ? 'button' : undefined}
          accessibilityLabel={`Currency ${getCurrency(currency).label}`}
        >
          <View style={styles.flex}>
            <Text style={styles.fieldLabel}>Currency</Text>
            <Text style={styles.fieldValue}>{getCurrency(currency).label}</Text>
          </View>
          {currencyChangeable && (
            <Feather
              name={choosingCurrency ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          )}
        </Pressable>
        {admin && !currencyChangeable && <Text style={styles.hint}>{CURRENCY_LOCKED}</Text>}
        {choosingCurrency && (
          <View style={styles.list}>
            {CURRENCIES.map((option) => (
              <Pressable
                key={option.code}
                style={styles.listRow}
                onPress={() => {
                  setCurrency(option.code);
                  setChoosingCurrency(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={option.label}
              >
                <Text style={styles.listText}>{option.label}</Text>
                {option.code === currency && <Feather name="check" size={18} color={colors.primary} />}
              </Pressable>
            ))}
          </View>
        )}

        {admin && (
          <View style={styles.saveRow}>
            <PrimaryButton
              label={busy ? 'Saving…' : 'Save changes'}
              onPress={save}
              disabled={!changed || busy}
            />
          </View>
        )}

        <View style={styles.sectionRow}>
          <Text style={styles.section}>MEMBERS</Text>
          <Text style={styles.count}>
            {group.members.length} {group.members.length === 1 ? 'person' : 'people'}
          </Text>
        </View>
        <View style={styles.list}>
          {group.members.map((memberId) => {
            const person = people[memberId] ?? { name: 'Member', color: colors.textMuted };
            const isMe = memberId === currentUser.id;
            const removal = memberRemoval(group, currentUser.id, memberId);
            const balance = balances[memberId] ?? 0;
            return (
              <View
                key={memberId}
                style={styles.memberRow}
                accessible={!removal.allowed}
                accessibilityLabel={`${isMe ? 'You' : person.name}${
                  group.roles?.[memberId] === 'admin' ? ', Admin' : ''
                }, ${formatMoney(balance, { currency: group.currency, signed: true })}`}
              >
                <MemberAvatar name={person.name} color={person.color} size={32} />
                <View style={styles.memberText}>
                  <Text style={styles.memberName}>{isMe ? 'You' : person.name}</Text>
                  <Text style={styles.memberRole}>
                    {group.roles?.[memberId] === 'admin' ? 'Admin · ' : ''}
                    {formatMoney(balance, { currency: group.currency, signed: true })}
                  </Text>
                </View>
                {removal.allowed && (
                  <Pressable
                    onPress={() => removeMember(memberId)}
                    disabled={busy}
                    style={styles.removeButton}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${person.name}`}
                  >
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                )}
                {removal.reason && <Text style={styles.reason}>{removal.reason}</Text>}
              </View>
            );
          })}
        </View>

        <Pressable
          style={styles.actionRow}
          onPress={() => navigation.navigate('InvitePeople', { groupId: group.id })}
          accessibilityRole="button"
          accessibilityLabel="Invite people"
        >
          <Feather name="user-plus" size={20} color={colors.primary} />
          <Text style={styles.actionText}>Invite people</Text>
        </Pressable>

        <Pressable
          style={styles.actionRow}
          onPress={leaveGroup}
          disabled={!leave.allowed || busy}
          accessibilityRole="button"
          accessibilityLabel="Leave group"
          accessibilityState={{ disabled: !leave.allowed || busy }}
        >
          <Feather
            name="log-out"
            size={20}
            color={leave.allowed ? colors.negativeText : colors.textMuted}
          />
          <View style={styles.flex}>
            <Text style={[styles.dangerText, !leave.allowed && styles.disabledText]}>
              Leave group
            </Text>
            {leave.reason && <Text style={styles.reasonBelow}>{leave.reason}</Text>}
          </View>
        </Pressable>

        {admin && (
          <Pressable
            style={styles.actionRow}
            onPress={deleteGroup}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Delete group"
          >
            <Feather name="trash-2" size={20} color={colors.negativeText} />
            <Text style={styles.dangerText}>Delete group</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.m,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPlaceholder: {
    width: 40,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.s,
  },
  screenTitle: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  nameRow: {
    flexDirection: 'row',
    gap: spacing.m,
  },
  preview: {
    width: 64,
    height: 64,
    borderRadius: radius.tile + 2,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameBox: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.tile + 2,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.l,
    justifyContent: 'center',
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  nameInput: {
    ...typography.body,
    fontSize: 17,
    color: colors.text,
    paddingVertical: 2,
  },
  error: {
    ...typography.caption,
    color: colors.negativeText,
    marginTop: spacing.s,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.s,
  },
  section: {
    ...typography.label,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginTop: spacing.xl,
    marginBottom: spacing.s,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  count: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xl,
    marginBottom: spacing.s,
  },
  icons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.tile + 2,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  fieldValue: {
    ...typography.body,
    fontSize: 17,
    color: colors.text,
    marginTop: 2,
  },
  saveRow: {
    marginTop: spacing.l,
  },
  list: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.s,
    paddingHorizontal: spacing.l,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.m,
  },
  listText: {
    ...typography.label,
    color: colors.text,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.m,
  },
  memberText: {
    flex: 1,
    marginLeft: spacing.m,
  },
  memberName: {
    ...typography.body,
    color: colors.text,
  },
  memberRole: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  removeButton: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: radius.pill,
    backgroundColor: colors.iconBackground,
  },
  removeText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.negativeText,
  },
  reason: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  reasonBelow: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    marginTop: spacing.m,
    padding: spacing.l,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  actionText: {
    ...typography.body,
    color: colors.primary,
  },
  dangerText: {
    ...typography.body,
    color: colors.negativeText,
  },
  disabledText: {
    color: colors.textMuted,
  },
});
