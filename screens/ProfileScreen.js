/**
 * ProfileScreen.js
 * Tab „Profile“ (Figma 22, Change add-profile; vorher SettingsScreen aus add-auth):
 * - dunkler Kopf mit Avatar, Name, E-Mail und den Pillen „3 groups“, „6 friends“, „Member since 2026“
 * - Account: Name ändern, Standardwährung wählen (gespeichert in Supabase), Language „English“
 * - Data: „Export expenses“ (CSV über das Teilen-Menü), „About SettlUp“ mit der Version
 * - „Log out“
 * Die Karte „Notifications“ aus Figma fehlt bewusst: die App verschickt keine Push-Nachrichten.
 * Rechnen und CSV in logic/profile.js.
 * Specs: openspec/specs/profile/spec.md,
 * openspec/changes/add-auth/specs/auth/spec.md
 */
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import appConfig from '../app.json';
import MemberAvatar from '../components/MemberAvatar';
import PrimaryButton from '../components/PrimaryButton';
import useStatusBarStyle from '../components/useStatusBarStyle';
import { OWN_COLOR } from '../logic/memberColors';
import {
  NAME_MAX,
  countLabel,
  expensesCsv,
  memberSinceYear,
  profileStats,
  validateName,
} from '../logic/profile';
import { useAuth } from '../store/AuthStore';
import { useGroups, usePeople } from '../store/ExpenseStore';
import { colors } from '../theme/colors';
import { CURRENCIES, getCurrency } from '../theme/groupIcons';
import { aboveTabBar } from '../theme/layout';
import { radius, spacing, typography } from '../theme/typography';

const VERSION = appConfig.expo.version;

function Row({ label, value, onPress, open, last, accessibilityLabel }) {
  const content = (
    <>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
      {onPress && (
        <Feather
          name={open ? 'chevron-up' : 'chevron-right'}
          size={18}
          color={colors.textSubtle}
        />
      )}
    </>
  );
  const style = [styles.row, !last && styles.rowDivider];
  if (!onPress) {
    return (
      <View style={style} accessible accessibilityLabel={accessibilityLabel ?? `${label} ${value}`}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      style={({ pressed }) => [...style, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${label} ${value}`}
    >
      {content}
    </Pressable>
  );
}

export default function ProfileScreen() {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();
  const { user, signOut, updateProfile } = useAuth();
  const groups = useGroups();
  const people = usePeople();
  const [busy, setBusy] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [nameError, setNameError] = useState(null);
  const [savingName, setSavingName] = useState(false);
  const [choosingCurrency, setChoosingCurrency] = useState(false);
  const [currencyError, setCurrencyError] = useState(null);

  const stats = profileStats(groups, user.id);
  const year = memberSinceYear(user.memberSince);
  const currency = user.defaultCurrency ?? 'EUR';

  const startEditing = () => {
    setNameDraft(user.name);
    setNameError(null);
    setEditingName(true);
  };

  const saveName = async () => {
    const problem = validateName(nameDraft);
    if (problem) {
      setNameError(problem);
      return;
    }
    setSavingName(true);
    setNameError(null);
    try {
      await updateProfile({ name: nameDraft });
      setEditingName(false);
    } catch (e) {
      setNameError(e.message);
    } finally {
      setSavingName(false);
    }
  };

  const chooseCurrency = async (code) => {
    setChoosingCurrency(false);
    if (code === currency) return;
    setCurrencyError(null);
    try {
      await updateProfile({ defaultCurrency: code });
    } catch (e) {
      setCurrencyError(e.message);
    }
  };

  const exportExpenses = async () => {
    const { csv, count } = expensesCsv(groups, user.id, people);
    if (count === 0) {
      Alert.alert('No expenses to export', 'Add an expense in one of your groups first.');
      return;
    }
    try {
      await Share.share({ title: 'SettlUp expenses', message: csv });
    } catch (e) {
      Alert.alert('Could not export', e.message);
    }
  };

  const logOut = async () => {
    setBusy(true);
    try {
      await signOut();
    } catch (e) {
      setBusy(false);
      Alert.alert('Could not log out', e.message);
    }
  };

  const pills = [
    countLabel(stats.groups, 'group'),
    countLabel(stats.friends, 'friend'),
    ...(year ? [`Member since ${year}`] : []),
  ];

  return (
    <ScrollView
      testID="profileScroll"
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: aboveTabBar(insets.bottom) + spacing.l }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.l }]}>
        <View style={styles.identity}>
          <MemberAvatar name={user.name} color={OWN_COLOR} size={64} />
          <View style={styles.identityText}>
            <Text style={styles.name} numberOfLines={1}>
              {user.name}
            </Text>
            <Text style={styles.email} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
        </View>
        <View style={styles.pills}>
          {pills.map((pill) => (
            <View key={pill} style={styles.pill}>
              <Text style={styles.pillText}>{pill}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.section}>ACCOUNT</Text>
        <View style={styles.card}>
          {editingName ? (
            <View style={[styles.editBox, styles.rowDivider]}>
              <Text style={styles.rowLabel}>Name</Text>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                style={styles.input}
                autoFocus
                maxLength={NAME_MAX + 10}
                returnKeyType="done"
                onSubmitEditing={saveName}
                accessibilityLabel="Your name"
              />
              {nameError && <Text style={styles.error}>{nameError}</Text>}
              <View style={styles.editButtons}>
                <Pressable
                  onPress={() => setEditingName(false)}
                  style={styles.cancel}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                  hitSlop={6}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
                <PrimaryButton
                  label={savingName ? 'Saving…' : 'Save'}
                  onPress={saveName}
                  disabled={savingName}
                  style={styles.save}
                />
              </View>
            </View>
          ) : (
            <Row label="Name" value={user.name} onPress={startEditing} />
          )}
          <Row
            label="Default currency"
            value={getCurrency(currency).code}
            onPress={() => setChoosingCurrency((open) => !open)}
            open={choosingCurrency}
            accessibilityLabel={`Default currency ${getCurrency(currency).label}`}
          />
          {choosingCurrency && (
            <View style={styles.options}>
              {CURRENCIES.map((option) => (
                <Pressable
                  key={option.code}
                  style={styles.option}
                  onPress={() => chooseCurrency(option.code)}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected: option.code === currency }}
                >
                  <Text style={styles.optionText}>{option.label}</Text>
                  {option.code === currency && (
                    <Feather name="check" size={18} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          )}
          {currencyError && <Text style={[styles.error, styles.cardError]}>{currencyError}</Text>}
          <Row label="Language" value="English" last />
        </View>

        <Text style={styles.section}>DATA</Text>
        <View style={styles.card}>
          <Row
            label="Export expenses"
            value="CSV"
            onPress={exportExpenses}
            accessibilityLabel="Export expenses as CSV"
          />
          <Row label="About SettlUp" value={`Version ${VERSION}`} last />
        </View>

        <PrimaryButton
          label={busy ? 'Logging out…' : 'Log out'}
          onPress={logOut}
          disabled={busy}
          style={styles.logout}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.header,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.l,
  },
  identityText: {
    flex: 1,
  },
  name: {
    ...typography.title,
    fontSize: 24,
    color: colors.onDark,
  },
  email: {
    ...typography.label,
    fontWeight: '500',
    color: colors.onDarkMuted,
    marginTop: 2,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginTop: spacing.l,
  },
  pill: {
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.xs + 2,
  },
  pillText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.onDark,
  },
  body: {
    paddingHorizontal: spacing.xl,
  },
  section: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textSubtle,
    marginTop: spacing.xl,
    marginBottom: spacing.s,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    paddingHorizontal: spacing.l,
    minHeight: 52,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.7,
  },
  rowLabel: {
    ...typography.label,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  rowValue: {
    ...typography.label,
    color: colors.textSecondary,
    maxWidth: '55%',
  },
  editBox: {
    padding: spacing.l,
    gap: spacing.s,
  },
  input: {
    ...typography.body,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.tile,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
  },
  editButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.l,
  },
  cancel: {
    paddingVertical: spacing.s,
  },
  cancelText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  save: {
    minWidth: 110,
  },
  error: {
    ...typography.caption,
    color: colors.negativeText,
  },
  cardError: {
    paddingHorizontal: spacing.l,
    paddingBottom: spacing.s,
  },
  options: {
    backgroundColor: colors.background,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    minHeight: 46,
  },
  optionText: {
    ...typography.label,
    color: colors.text,
  },
  logout: {
    marginTop: spacing.xxl,
    backgroundColor: colors.negative,
    shadowColor: colors.negative,
  },
});
