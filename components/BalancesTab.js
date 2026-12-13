/**
 * BalancesTab.js
 * Reiter „Balances“ einer Gruppe (Figma 08, Change add-balances-screen): Saldo jedes Mitglieds
 * mit Balken (grün nach rechts = bekommt Geld, rot nach links = schuldet), darunter „Settle up“
 * mit den vorgeschlagenen Zahlungen. „Mark as paid“ sehen nur Zahler und Empfänger; danach
 * erscheint 5 Sekunden lang „Payment recorded“ mit „Undo“. Ohne Schulden steht „All square!“
 * da. Ist nach einer Zahlung niemand mehr im Minus, ruft der Reiter `onAllSquare(settlement)` auf;
 * „Undo“ gibt es dann auf dem Screen „All square!“.
 * Spec: openspec/changes/add-balances-screen/specs/group-balances/spec.md
 */
import { useEffect, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import MemberAvatar from './MemberAvatar';
import { computeBalances } from '../logic/computeBalances';
import { formatMoney } from '../logic/formatMoney';
import {
  balanceRows,
  canMarkAsPaid,
  groupSettlement,
  isAllSquare,
  paymentLabel,
} from '../logic/balanceView';
import { useExpenseActions } from '../store/ExpenseStore';
import { amountColor, colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

const UNDO_MS = 5000;

export default function BalancesTab({
  group,
  people,
  currentUserId,
  header,
  bottomSpace,
  refreshing,
  onRefresh,
  onAllSquare,
}) {
  const { markAsPaid, undoSettlement } = useExpenseActions();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [recorded, setRecorded] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const { balances, payments } = groupSettlement(group);
  const rows = balanceRows(balances, group.members, people, currentUserId);
  const money = (cents, signed = false) => formatMoney(cents, { currency: group.currency, signed });
  const person = (id) => people[id] ?? { name: 'Member', color: colors.textMuted };

  const showUndo = (settlement) => {
    clearTimeout(timer.current);
    setRecorded(settlement);
    timer.current = setTimeout(() => setRecorded(null), UNDO_MS);
  };

  const pay = async (payment, key) => {
    setBusy(key);
    setError(null);
    try {
      const settlement = await markAsPaid(group.id, payment);
      const after = computeBalances(group.expenses, [...group.settlements, settlement], group.members);
      setBusy(null);
      if (isAllSquare(after) && onAllSquare) onAllSquare(settlement);
      else showUndo(settlement);
    } catch (e) {
      setBusy(null);
      setError(e.message);
    }
  };

  const undo = async () => {
    const settlement = recorded;
    clearTimeout(timer.current);
    setRecorded(null);
    setError(null);
    try {
      await undoSettlement(group.id, settlement.id);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        testID="balancesList"
        contentContainerStyle={{ paddingBottom: bottomSpace }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.onDark} />
        }
      >
        {header}

        <View style={styles.card}>
          {rows.map((row) => (
            <View
              key={row.id}
              style={styles.balanceRow}
              accessibilityLabel={`${row.name} ${money(row.cents, true)}`}
            >
              <MemberAvatar name={person(row.id).name} color={row.color} size={32} />
              <View style={styles.flex}>
                <View style={styles.balanceTop}>
                  <Text style={styles.name}>{row.name}</Text>
                  <Text style={[styles.amount, { color: amountColor(row.cents) }]}>
                    {money(row.cents, true)}
                  </Text>
                </View>
                <View style={styles.track}>
                  <View style={styles.half}>
                    {row.cents < 0 && (
                      <View
                        testID={`bar-${row.id}`}
                        style={[styles.bar, styles.barOwe, { width: `${row.barPercent}%` }]}
                      />
                    )}
                  </View>
                  <View style={styles.middle} />
                  <View style={[styles.half, styles.halfRight]}>
                    {row.cents > 0 && (
                      <View
                        testID={`bar-${row.id}`}
                        style={[styles.bar, styles.barGet, { width: `${row.barPercent}%` }]}
                      />
                    )}
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Settle up</Text>
          {payments.length > 0 && (
            <View style={styles.countRow}>
              <Feather name="zap" size={14} color={colors.primary} />
              <Text style={styles.count}>
                {payments.length} {payments.length === 1 ? 'payment' : 'payments'}
              </Text>
            </View>
          )}
        </View>

        {payments.length === 0 ? (
          <View style={styles.square}>
            <Feather name="check-circle" size={28} color={colors.positive} />
            <Text style={styles.squareTitle}>All square!</Text>
            <Text style={styles.squareText}>Nobody owes anybody anything.</Text>
          </View>
        ) : (
          payments.map((payment) => {
            const key = `${payment.from}-${payment.to}-${payment.amountCents}`;
            const label = paymentLabel(payment, people, currentUserId);
            return (
              <View key={key} style={styles.payment} accessibilityLabel={`${label} ${money(payment.amountCents)}`}>
                <MemberAvatar name={person(payment.from).name} color={person(payment.from).color} size={32} />
                <View style={styles.arrow}>
                  <Feather name="arrow-right" size={14} color={colors.primary} />
                </View>
                <MemberAvatar name={person(payment.to).name} color={person(payment.to).color} size={32} />
                <View style={styles.paymentText}>
                  <Text style={styles.paymentLabel}>{label}</Text>
                  <Text style={styles.paymentAmount}>{money(payment.amountCents)}</Text>
                </View>
                {canMarkAsPaid(payment, currentUserId) && (
                  <Pressable
                    style={[styles.markButton, busy && styles.markDisabled]}
                    onPress={() => pay(payment, key)}
                    disabled={busy !== null}
                    accessibilityRole="button"
                    accessibilityLabel={`Mark as paid: ${label}`}
                  >
                    <Text style={styles.markText}>{busy === key ? 'Saving…' : 'Mark as paid'}</Text>
                  </Pressable>
                )}
              </View>
            );
          })
        )}

        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      {recorded && (
        <View style={[styles.undoBar, { bottom: bottomSpace - 70 }]}>
          <Feather name="check" size={18} color={colors.onDark} />
          <Text style={styles.undoText}>Payment recorded</Text>
          <Pressable onPress={undo} accessibilityRole="button" accessibilityLabel="Undo" hitSlop={8}>
            <Text style={styles.undoButton}>Undo</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    marginHorizontal: spacing.xl,
    marginTop: spacing.l,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    paddingVertical: spacing.s,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  name: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  amount: {
    ...typography.body,
    fontWeight: '800',
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.iconBackground,
  },
  half: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  halfRight: {
    justifyContent: 'flex-start',
  },
  middle: {
    width: 1,
    height: 12,
    backgroundColor: colors.border,
  },
  bar: {
    height: 8,
  },
  barGet: {
    backgroundColor: colors.positive,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  barOwe: {
    backgroundColor: colors.negative,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    marginBottom: spacing.s,
  },
  sectionTitle: {
    ...typography.body,
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  count: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  payment: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.s,
    padding: spacing.m,
  },
  arrow: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginHorizontal: 4,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentText: {
    flex: 1,
    marginLeft: spacing.m,
  },
  paymentLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  paymentAmount: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  markButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
  },
  markDisabled: {
    opacity: 0.6,
  },
  markText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.onDark,
  },
  square: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    marginHorizontal: spacing.xl,
    padding: spacing.xl,
    gap: spacing.s,
  },
  squareTitle: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  squareText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  error: {
    ...typography.caption,
    color: colors.negativeText,
    textAlign: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.m,
  },
  undoBar: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.text,
    borderRadius: radius.card,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  undoText: {
    ...typography.body,
    flex: 1,
    color: colors.onDark,
  },
  undoButton: {
    ...typography.body,
    fontWeight: '800',
    color: '#A5B4FC',
  },
});
