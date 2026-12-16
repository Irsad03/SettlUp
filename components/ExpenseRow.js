/**
 * ExpenseRow.js
 * Eine Zeile der Ausgabenliste (Figma 06): Kategorie-Icon, Titel, „Anna paid“,
 * Betrag und „you owe“ (rot) bzw. „you lent“ (grün).
 * add-all-expenses: optional groupName → zweite Zeile „Mallorca Trip · Anna paid“ (Figma 21).
 * improve-lists-and-invites: „only you“, wenn man selbst bezahlt hat und alles selbst trägt;
 * prefix ersetzt den Gruppennamen in der zweiten Zeile (in „By group“ das Datum: „12 Jun · …“).
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import CategoryIcon from './CategoryIcon';
import { formatMoney } from '../logic/formatMoney';
import { myPart, paidByText } from '../logic/expenseList';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function ExpenseRow({
  expense,
  currency,
  userId,
  people,
  onPress,
  groupName,
  prefix,
}) {
  const lead = prefix ?? groupName;
  const part = myPart(expense, userId);
  const partText =
    part.kind === 'none'
      ? 'not involved'
      : part.kind === 'own'
        ? 'only you'
        : `you ${part.kind} ${formatMoney(part.cents, { currency })}`;
  const partColor =
    part.kind === 'owe'
      ? colors.negativeText
      : part.kind === 'lent'
        ? colors.positiveText
        : colors.textSubtle;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={expense.title}
    >
      <CategoryIcon category={expense.category} />
      <View style={styles.middle}>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {lead ? `${lead} · ` : ''}
          {paidByText(expense, userId, people)}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatMoney(expense.amountCents, { currency })}</Text>
        <Text style={[styles.part, { color: partColor }]}>{partText}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.m,
    marginBottom: spacing.m,
    gap: spacing.m,
  },
  pressed: {
    opacity: 0.85,
  },
  middle: {
    flex: 1,
  },
  title: {
    ...typography.body,
    color: colors.text,
  },
  sub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    ...typography.body,
    color: colors.text,
  },
  part: {
    ...typography.caption,
    fontWeight: '600',
    marginTop: 2,
  },
});
