/**
 * SplitExpenseScreen.js
 * Neue Ausgabe, Schritt 2 von 2 „Split it“ mit drei Reitern:
 * - Equal (Figma 16): Häkchen pro Person, der Rest teilt gleichmäßig
 * - Pie (Figma 17): Tortendiagramm mit ziehbaren Anteilen (components/PieSplit.js)
 * - Items (Figma 18): Posten den Personen zuordnen (components/ItemsSplit.js)
 * „Save expense“ speichert im ExpenseStore und zeigt „Split done!“ (Figma 19);
 * beim Bearbeiten geht es direkt zurück zum Detail.
 * add-expense-storage: Speichern geht an Supabase. Währenddessen ist der Button gesperrt
 * („Saving…“); schlägt es fehl, bleibt der Screen mit allen Werten offen und zeigt die Meldung.
 * fix-review-findings: Kopfzeile bei Equal aus den echten Anteilen („€33.33–€33.34“);
 * fehlt die Gruppe, „Group not found“ statt Absturz.
 * add-receipt-photos: Nach dem Speichern wird ein Belegfoto aus `draft.receipt` hochgeladen (oder
 * entfernt). Scheitert das, bleibt die Ausgabe gespeichert und eine Meldung erscheint.
 * Specs: openspec/specs/expense-splitting/spec.md,
 * openspec/specs/expense-splitting/spec.md,
 * openspec/specs/expenses/spec.md
 */
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import ItemsSplit from '../components/ItemsSplit';
import MemberAvatar from '../components/MemberAvatar';
import NotFoundState from '../components/NotFoundState';
import PieSplit from '../components/PieSplit';
import PrimaryButton from '../components/PrimaryButton';
import SegmentedControl from '../components/SegmentedControl';
import { useCurrentUser, useExpenseActions, useGroup, usePeople } from '../store/ExpenseStore';
import { shareRange, splitByPercent, splitEqual } from '../logic/splitAmount';
import { equalPercents } from '../logic/pieSplit';
import { itemsSummary, totalsByPerson } from '../logic/itemSplit';
import { formatMoney } from '../logic/formatMoney';
import { toDateKey } from '../logic/expenseList';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import useStatusBarStyle from '../components/useStatusBarStyle';

const MODES = [
  { value: 'equal', label: 'Equal' },
  { value: 'pie', label: 'Pie' },
  { value: 'items', label: 'Items' },
];

export default function SplitExpenseScreen({ navigation, route }) {
  useStatusBarStyle('dark');
  const { groupId, expenseId, draft } = route.params;
  const group = useGroup(groupId);
  const { addExpense, updateExpense, setReceipt } = useExpenseActions();
  const currentUser = useCurrentUser();
  const people = usePeople();
  const existing = group?.expenses.find((e) => e.id === expenseId);
  // Vor den Hooks absichern: fehlt die Gruppe, darf kein Startwert auf group.members zugreifen.
  const members = group?.members ?? [];

  const [mode, setMode] = useState(existing?.splitMode ?? 'equal');
  const [included, setIncluded] = useState(() =>
    existing && existing.splitMode !== 'items'
      ? members.filter((id) => existing.shares[id] !== undefined)
      : members,
  );
  const [percents, setPercents] = useState(() =>
    existing?.splitMode === 'pie' ? existing.percents : equalPercents(included),
  );
  const [items, setItems] = useState(existing?.items ?? []);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  if (!group) {
    return <NotFoundState message="Group not found" onBack={() => navigation.goBack()} />;
  }

  const currency = group.currency;
  const summary = itemsSummary(items, draft.amountCents);

  let shares = {};
  if (mode === 'items') shares = totalsByPerson(items);
  else if (included.length > 0 && mode === 'pie')
    shares = splitByPercent(draft.amountCents, percents);
  else if (included.length > 0) shares = splitEqual(draft.amountCents, included);

  const canSave = mode === 'items' ? summary.complete : included.length > 0;

  // Kopfzeile aus denselben Anteilen wie die Liste: „€24.00“ oder bei Rest-Cents „€33.33–€33.34“.
  const range = shareRange(shares);
  const perPerson =
    range.min === range.max
      ? formatMoney(range.min, { currency })
      : `${formatMoney(range.min, { currency })}–${formatMoney(range.max, { currency })}`;

  const toggle = (id) => {
    const next = included.includes(id)
      ? included.filter((m) => m !== id)
      : group.members.filter((m) => m === id || included.includes(m));
    setIncluded(next);
    setPercents(equalPercents(next));
  };

  // Das Foto kommt erst nach der Ausgabe, weil der Pfad ihre ID braucht.
  const saveReceipt = async (saved, receipt) => {
    if (!receipt) return;
    try {
      await setReceipt(groupId, saved, receipt.uri ?? null);
    } catch {
      Alert.alert('Receipt photo', 'The receipt photo could not be uploaded.');
    }
  };

  const save = async () => {
    if (saving) return;
    const { receipt, ...fields } = draft;
    const expense = { ...fields, splitMode: mode, shares };
    if (mode === 'pie') expense.percents = percents;
    if (mode === 'items') expense.items = items;
    setSaving(true);
    setSaveError(null);
    try {
      if (existing) {
        const { percents: _p, items: _i, ...rest } = existing;
        const saved = await updateExpense(groupId, { ...rest, ...expense });
        await saveReceipt(saved, receipt);
        navigation.pop(2);
      } else {
        const created = await addExpense(groupId, { ...expense, spentAt: toDateKey() });
        await saveReceipt(created, receipt);
        navigation.replace('SplitDone', { groupId, expenseId: created.id });
      }
    } catch (error) {
      setSaveError(error.message);
      setSaving(false);
    }
  };

  let saveLabel = 'Save expense';
  if (saving) saveLabel = 'Saving…';
  else if (mode === 'items' && !summary.complete) saveLabel = 'Assign all items to save';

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
          <Text style={styles.screenTitle}>Split it</Text>
          <Text style={styles.sub} numberOfLines={1}>
            {draft.title} · {formatMoney(draft.amountCents, { currency })}
          </Text>
        </View>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        scrollEnabled={scrollEnabled}
        keyboardShouldPersistTaps="handled"
      >
        <SegmentedControl options={MODES} value={mode} onChange={setMode} style={styles.modes} />

        {mode === 'equal' && (
          <>
            <Text style={styles.perPerson}>{perPerson}</Text>
            <Text style={styles.perPersonSub}>
              per person · {included.length} {included.length === 1 ? 'person' : 'people'} ·{' '}
              {formatMoney(draft.amountCents, { currency })} total
            </Text>

            <View style={styles.card}>
              {group.members.map((id) => {
                const checked = included.includes(id);
                const name = id === currentUser.id ? 'You' : people[id].name;
                return (
                  <Pressable
                    key={id}
                    style={styles.row}
                    onPress={() => toggle(id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    accessibilityLabel={name}
                  >
                    <View style={[styles.checkbox, checked && styles.checkboxOn]}>
                      {checked && <Feather name="check" size={14} color={colors.onDark} />}
                    </View>
                    <MemberAvatar name={people[id].name} color={people[id].color} size={32} />
                    <Text style={[styles.name, !checked && styles.muted]}>{name}</Text>
                    <Text style={[styles.share, !checked && styles.muted]}>
                      {checked ? formatMoney(shares[id], { currency }) : '—'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.hint}>
              Tap a person to leave them out. The rest is split equally.
            </Text>
          </>
        )}

        {mode === 'pie' && (
          <PieSplit
            amountCents={draft.amountCents}
            currency={currency}
            members={group.members}
            included={included}
            percents={percents}
            people={people}
            currentUserId={currentUser.id}
            onToggle={toggle}
            onChangePercents={setPercents}
            onDragStateChange={(active) => setScrollEnabled(!active)}
          />
        )}

        {mode === 'items' && (
          <ItemsSplit
            amountCents={draft.amountCents}
            currency={currency}
            title={draft.title}
            members={group.members}
            items={items}
            people={people}
            currentUserId={currentUser.id}
            onChangeItems={setItems}
          />
        )}
      </ScrollView>

      {saveError && (
        <Text style={styles.error} accessibilityRole="alert">
          {saveError}
        </Text>
      )}
      <PrimaryButton
        label={saveLabel}
        onPress={save}
        disabled={!canSave || saving}
        style={styles.saveButton}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginTop: spacing.s,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 44,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.s,
  },
  screenTitle: {
    ...typography.body,
    fontSize: 18,
    color: colors.text,
  },
  sub: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
  },
  modes: {
    marginTop: spacing.l,
    backgroundColor: colors.iconBackground,
    elevation: 0,
    shadowOpacity: 0,
  },
  perPerson: {
    fontSize: 44,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
  perPersonSub: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    marginTop: spacing.xxl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: radius.card,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    minHeight: 52,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  name: {
    ...typography.body,
    flex: 1,
    color: colors.text,
  },
  share: {
    ...typography.body,
    color: colors.text,
  },
  muted: {
    color: colors.textSubtle,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.l,
  },
  saveButton: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.l,
  },
  error: {
    ...typography.label,
    color: colors.negativeText,
    textAlign: 'center',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.s,
  },
});
