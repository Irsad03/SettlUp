/**
 * NewGroupScreen.js
 * Neue Gruppe anlegen (Figma 03 New group): Icon-Vorschau und Gruppenname, sechs Icons,
 * Standardwährung, Mitglieder („You · Admin“) und die Karte „Invite people“
 * (Hinweis: erst anlegen, dann in der Gruppe über „⋯“ einladen – add-group-invites, Figma 04).
 * „Create group“ speichert in Supabase und öffnet die neue Gruppe.
 * add-profile: die Standardwährung aus dem Profil ist vorausgewählt.
 * Specs: openspec/specs/groups/spec.md,
 * openspec/specs/group-invites/spec.md
 */
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import GroupIcon from '../components/GroupIcon';
import MemberAvatar from '../components/MemberAvatar';
import PrimaryButton from '../components/PrimaryButton';
import { useCurrentUser, useExpenseActions } from '../store/ExpenseStore';
import { CURRENCIES, GROUP_ICONS, getCurrency } from '../theme/groupIcons';
import { OWN_COLOR } from '../logic/memberColors';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import useStatusBarStyle from '../components/useStatusBarStyle';

const MAX_NAME = 40;

function inviteAfterCreating() {
  Alert.alert('Invite people', 'Create the group first, then tap ⋯ in the group to invite people.');
}

export default function NewGroupScreen({ navigation }) {
  useStatusBarStyle('dark');
  const currentUser = useCurrentUser();
  const { createGroup } = useExpenseActions();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('sun');
  const [currency, setCurrency] = useState(currentUser.defaultCurrency ?? 'EUR');
  const [choosingCurrency, setChoosingCurrency] = useState(false);
  const [busy, setBusy] = useState(false);

  const canCreate = name.trim().length > 0 && !busy;

  const create = async () => {
    setBusy(true);
    try {
      const group = await createGroup({ name, icon, currency });
      navigation.goBack();
      navigation.navigate('Main', {
        screen: 'Groups',
        params: { screen: 'GroupDetail', params: { groupId: group.id } },
      });
    } catch (e) {
      setBusy(false);
      Alert.alert('Could not create the group', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.close}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Feather name="x" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.titleBlock}>
          <Text style={styles.screenTitle}>New group</Text>
          <Text style={styles.subtitle}>Name, icon and invite</Text>
        </View>
        <View style={styles.closePlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.nameRow}>
          <View style={styles.preview} accessibilityLabel={`Icon ${icon}`}>
            <GroupIcon icon={icon} size={28} />
          </View>
          <View style={styles.nameBox}>
            <Text style={styles.fieldLabel}>Group name</Text>
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Mallorca Trip"
              placeholderTextColor={colors.textMuted}
              maxLength={MAX_NAME}
              accessibilityLabel="Group name"
              autoFocus
            />
          </View>
        </View>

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

        <Text style={styles.section}>CURRENCY</Text>
        <Pressable
          style={styles.field}
          onPress={() => setChoosingCurrency((open) => !open)}
          accessibilityRole="button"
          accessibilityLabel={`Default currency ${getCurrency(currency).label}`}
        >
          <View style={styles.flex}>
            <Text style={styles.fieldLabel}>Default currency</Text>
            <Text style={styles.fieldValue}>{getCurrency(currency).label}</Text>
          </View>
          <Feather
            name={choosingCurrency ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.textSecondary}
          />
        </Pressable>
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

        <View style={styles.sectionRow}>
          <Text style={styles.section}>MEMBERS</Text>
          <Text style={styles.count}>1 person</Text>
        </View>
        <View style={styles.list}>
          <View style={styles.memberRow}>
            <MemberAvatar name={currentUser.name} color={OWN_COLOR} size={32} />
            <View style={styles.memberText}>
              <Text style={styles.memberName}>You</Text>
              <Text style={styles.memberRole}>Admin</Text>
            </View>
          </View>
        </View>

        <Pressable
          style={styles.invite}
          onPress={inviteAfterCreating}
          accessibilityRole="button"
          accessibilityLabel="Invite people"
        >
          <View style={styles.inviteIcon}>
            <Feather name="plus" size={22} color={colors.onDark} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.inviteTitle}>Invite people</Text>
            <Text style={styles.inviteText}>Share a code or QR code – no email needed</Text>
          </View>
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label={busy ? 'Creating…' : 'Create group'}
          onPress={create}
          disabled={!canCreate}
        />
      </View>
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
  close: {
    width: 40,
    height: 40,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closePlaceholder: {
    width: 40,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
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
    paddingBottom: spacing.xxl,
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
  invite: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    marginTop: spacing.l,
    padding: spacing.l,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  inviteIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.header,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteTitle: {
    ...typography.body,
    color: colors.text,
  },
  inviteText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
    paddingTop: spacing.s,
  },
});
