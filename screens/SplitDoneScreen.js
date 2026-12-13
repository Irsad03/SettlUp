/**
 * SplitDoneScreen.js
 * „Split done!“ nach dem Speichern einer neuen Ausgabe (Figma 19): Beleg-Karte, Anteile pro
 * Person und wer dem Zahler wie viel schuldet. „Done“ schließt das Modal,
 * „Add another expense“ startet eine neue, leere Ausgabe in derselben Gruppe.
 * fix-review-findings: fehlt die Ausgabe, „Expense not found“ mit „Go back“.
 * Specs: openspec/changes/add-unequal-splits/specs/expense-splitting/spec.md,
 * openspec/changes/fix-review-findings/specs/app-shell/spec.md
 */
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import MemberAvatar from '../components/MemberAvatar';
import NotFoundState from '../components/NotFoundState';
import PrimaryButton from '../components/PrimaryButton';
import { useCurrentUser, useGroup, usePeople } from '../store/ExpenseStore';
import { formatMoney } from '../logic/formatMoney';
import { debtsFromExpense, participantCount } from '../logic/splitSummary';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import useStatusBarStyle from '../components/useStatusBarStyle';

function debtText({ debtor, creditor }, meId, people) {
  const name = (id) => (id === meId ? 'You' : people[id].name);
  if (creditor === meId) return `${name(debtor)} owes you`;
  if (debtor === meId) return `You owe ${name(creditor)}`;
  return `${name(debtor)} owes ${name(creditor)}`;
}

export default function SplitDoneScreen({ navigation, route }) {
  useStatusBarStyle('dark');
  const { groupId, expenseId } = route.params;
  const group = useGroup(groupId);
  const currentUser = useCurrentUser();
  const people = usePeople();
  const name = (id) => (id === currentUser.id ? 'You' : people[id].name);
  const expense = group?.expenses.find((e) => e.id === expenseId);

  if (!expense) {
    return <NotFoundState message="Expense not found" onBack={() => navigation.goBack()} />;
  }

  const currency = group.currency;
  const money = (cents, signed = false) => formatMoney(cents, { currency, signed });
  const sharers = group.members.filter((id) => (expense.shares[id] ?? 0) > 0);
  const debts = debtsFromExpense(expense, group.members);
  const count = participantCount(expense);

  // schließt Schritt 1 und „Split done!“ gemeinsam
  const close = () => navigation.popTo('Main');
  const addAnother = () => {
    navigation.popTo('Main');
    navigation.navigate('AddExpense', { groupId });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Pressable
          style={styles.close}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Feather name="x" size={22} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.receipt}>
          <Text style={styles.receiptTitle} numberOfLines={1}>
            {expense.title.toUpperCase()}
          </Text>
          <View style={styles.receiptLine} />
          <View style={[styles.receiptLine, styles.receiptLineShort]} />
          <View style={styles.receiptLine} />
          <Text style={styles.receiptAmount}>{money(expense.amountCents)}</Text>
        </View>

        <View style={styles.sharers}>
          {sharers.map((id) => (
            <View key={id} style={styles.sharer}>
              <Text
                style={[
                  styles.shareChip,
                  { borderColor: people[id].color, color: people[id].color },
                ]}
              >
                {money(expense.shares[id])}
              </Text>
              <View style={styles.dashed} />
              <MemberAvatar name={people[id].name} color={people[id].color} size={44} />
              <Text style={styles.sharerName}>{name(id)}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.done}>Split done!</Text>
        <Text style={styles.sub}>
          {expense.title} · {money(expense.amountCents)}
          {'\n'}is now shared by {count} {count === 1 ? 'person' : 'people'}
        </Text>

        {debts.length > 0 && (
          <View style={styles.card}>
            {debts.map((debt) => {
              const forMe = debt.creditor === currentUser.id;
              const byMe = debt.debtor === currentUser.id;
              const color = forMe ? colors.positiveText : byMe ? colors.negativeText : colors.textSecondary;
              const cents = byMe ? -debt.cents : debt.cents;
              return (
                <View key={debt.debtor} style={styles.debtRow}>
                  <MemberAvatar
                    name={people[debt.debtor].name}
                    color={people[debt.debtor].color}
                    size={26}
                  />
                  <Text style={styles.debtText}>{debtText(debt, currentUser.id, people)}</Text>
                  <Text style={[styles.debtAmount, { color }]}>
                    {forMe || byMe ? money(cents, true) : money(cents)}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <Pressable
          style={styles.another}
          onPress={addAnother}
          accessibilityRole="button"
          accessibilityLabel="Add another expense"
        >
          <Text style={styles.anotherText}>Add another expense</Text>
        </Pressable>
      </ScrollView>

      <PrimaryButton label="Done" onPress={close} style={styles.doneButton} />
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
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.xl,
    marginTop: spacing.s,
  },
  close: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
    alignItems: 'center',
  },
  receipt: {
    width: 120,
    padding: spacing.m,
    borderRadius: 10,
    backgroundColor: colors.card,
    transform: [{ rotate: '-4deg' }],
    elevation: 6,
    shadowColor: colors.text,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    gap: 6,
  },
  receiptTitle: {
    ...typography.caption,
    fontWeight: '800',
    color: colors.text,
  },
  receiptLine: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
  },
  receiptLineShort: {
    width: '60%',
  },
  receiptAmount: {
    ...typography.body,
    color: colors.primary,
    textAlign: 'center',
    marginTop: 4,
  },
  sharers: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.m,
    marginTop: spacing.xl,
  },
  sharer: {
    alignItems: 'center',
    minWidth: 64,
  },
  shareChip: {
    ...typography.caption,
    fontWeight: '700',
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  dashed: {
    width: 0,
    height: 22,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C7D2FE',
  },
  sharerName: {
    ...typography.label,
    color: colors.text,
    marginTop: 4,
  },
  done: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
    marginTop: spacing.xxl,
  },
  sub: {
    ...typography.label,
    fontWeight: '500',
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  card: {
    alignSelf: 'stretch',
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: radius.card,
    paddingHorizontal: spacing.l,
  },
  debtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    minHeight: 48,
  },
  debtText: {
    ...typography.label,
    flex: 1,
    color: colors.text,
  },
  debtAmount: {
    ...typography.body,
  },
  another: {
    minHeight: 44,
    justifyContent: 'center',
    marginTop: spacing.m,
  },
  anotherText: {
    ...typography.label,
    color: colors.primary,
  },
  doneButton: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.l,
  },
});
