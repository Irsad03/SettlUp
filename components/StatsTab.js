/**
 * StatsTab.js
 * Reiter „Stats“ einer Gruppe (Figma 10, Change add-statistics):
 * - „Spending by category“: Donut mit „Total“ in der Mitte, Legende mit ganzen Prozent
 * - „Paid per person“: Balken pro Mitglied, größter Betrag = voller Balken
 * - Kacheln „Per person“, „Expenses“, „Days“
 * Ohne Ausgaben „No expenses yet“. Rechnen in logic/groupStats.js; nur Ausgaben, keine Zahlungen.
 * Spec: openspec/specs/group-statistics/spec.md
 */
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import DonutChart from './DonutChart';
import MemberAvatar from './MemberAvatar';
import { formatMoney } from '../logic/formatMoney';
import { groupKeyFigures, paidPerPerson, spendingByCategory } from '../logic/groupStats';
import { getCategory } from '../theme/categories';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

function Tile({ label, value }) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label} ${value}`}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

export default function StatsTab({
  group,
  people,
  currentUserId,
  header,
  bottomSpace,
  refreshing,
  onRefresh,
}) {
  const money = (cents) => formatMoney(cents, { currency: group.currency });
  const categories = spendingByCategory(group.expenses);
  const payers = paidPerPerson(group);
  const figures = groupKeyFigures(group);
  const maxPaid = payers.length > 0 ? payers[0].cents : 0;
  const person = (id) => people[id] ?? { name: 'Someone', color: colors.textMuted };

  return (
    <ScrollView
      testID="statsList"
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: bottomSpace }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.onDark} />
      }
    >
      {header}

      {figures.count === 0 ? (
        <View style={styles.empty}>
          <Feather name="pie-chart" size={36} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No expenses yet</Text>
          <Text style={styles.emptyText}>
            Add the first expense in "Expenses" to see where the money goes.
          </Text>
        </View>
      ) : (
        <View style={styles.body}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>SPENDING BY CATEGORY</Text>
            <View style={styles.categoryRow}>
              <View
                accessible
                accessibilityLabel={`Total ${money(figures.totalCents)}`}
                testID="donut"
              >
                <DonutChart
                  segments={categories.map((c) => ({
                    key: c.category,
                    value: c.cents,
                    color: getCategory(c.category).color,
                  }))}
                  label="Total"
                  value={money(figures.totalCents)}
                />
              </View>
              <View style={styles.legend}>
                {categories.map((c) => {
                  const info = getCategory(c.category);
                  return (
                    <View
                      key={c.category}
                      style={styles.legendRow}
                      accessible
                      accessibilityLabel={`${info.label} ${c.percent} percent, ${money(c.cents)}`}
                    >
                      <View style={[styles.dot, { backgroundColor: info.color }]} />
                      <Text style={styles.legendName} numberOfLines={1}>
                        {info.label}
                      </Text>
                      <Text style={styles.legendPercent}>{c.percent}%</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>PAID PER PERSON</Text>
            {payers.map(({ userId, cents }) => {
              const p = person(userId);
              const name = userId === currentUserId ? 'You' : p.name;
              const width = maxPaid > 0 ? `${Math.round((cents / maxPaid) * 100)}%` : '0%';
              return (
                <View
                  key={userId}
                  style={styles.payerRow}
                  accessible
                  accessibilityLabel={`${name} paid ${money(cents)}`}
                >
                  <MemberAvatar name={p.name} color={p.color} size={32} />
                  <View style={styles.track}>
                    <View
                      testID={`paid-bar-${userId}`}
                      style={[styles.bar, { width, backgroundColor: p.color }]}
                    />
                  </View>
                  <Text style={styles.payerAmount}>{money(cents)}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.tiles}>
            <Tile label="Per person" value={money(figures.perPersonCents)} />
            <Tile label="Expenses" value={String(figures.count)} />
            <Tile label="Days" value={String(figures.days)} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.l,
    gap: spacing.l,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.l,
  },
  cardTitle: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textSubtle,
    marginBottom: spacing.m,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.l,
  },
  legend: {
    flex: 1,
    gap: spacing.s,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendName: {
    ...typography.label,
    flex: 1,
    color: colors.text,
  },
  legendPercent: {
    ...typography.label,
    color: colors.textSecondary,
  },
  payerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    marginBottom: spacing.m,
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.iconBackground,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: radius.pill,
  },
  payerAmount: {
    ...typography.label,
    fontWeight: '700',
    color: colors.text,
    minWidth: 76,
    textAlign: 'right',
  },
  tiles: {
    flexDirection: 'row',
    gap: spacing.s,
  },
  tile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.tile,
    padding: spacing.m,
  },
  tileLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  tileValue: {
    ...typography.body,
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.s,
    paddingHorizontal: spacing.xxl,
    marginTop: spacing.xxl,
  },
  emptyTitle: {
    ...typography.body,
    color: colors.text,
  },
  emptyText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
