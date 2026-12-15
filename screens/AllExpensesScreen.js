/**
 * AllExpensesScreen.js
 * Tab „All expenses“ (Figma 21): Ausgaben aller Gruppen, neueste zuerst und nach Tag gruppiert.
 * Oben Chips „All“ / pro Gruppe, darunter die Kacheln „Total“, „Your share“, „Expenses“.
 * Antippen öffnet die Detailseite (Figma 07) im eigenen Stack des Tabs, „Back“ kommt hierher
 * zurück. Daten aus dem ExpenseStore, keine eigene Abfrage; nach unten ziehen lädt neu.
 * Mehrere Währungen werden nicht addiert: eine Zeile pro Währung in den Kacheln.
 * Spec: openspec/specs/all-expenses/spec.md
 */
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import ExpenseRow from '../components/ExpenseRow';
import PrimaryButton from '../components/PrimaryButton';
import useStatusBarStyle from '../components/useStatusBarStyle';
import { collectExpenses, expenseTotals, filterChips } from '../logic/allExpenses';
import { groupExpensesByDay } from '../logic/expenseList';
import { formatMoney } from '../logic/formatMoney';
import {
  useCurrentUser,
  useExpenseActions,
  useGroups,
  useGroupsStatus,
  usePeople,
} from '../store/ExpenseStore';
import { colors } from '../theme/colors';
import { aboveTabBar } from '../theme/layout';
import { radius, spacing, typography } from '../theme/typography';

/** Beträge einer Kachel: eine Zeile pro Währung, ohne Ausgaben „€0.00“. */
function moneyLines(sums) {
  if (sums.length === 0) return [formatMoney(0)];
  return sums.map((s) => formatMoney(s.cents, { currency: s.currency }));
}

function Tile({ label, lines }) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label} ${lines.join(', ')}`}>
      <Text style={styles.tileLabel}>{label}</Text>
      {lines.map((line) => (
        <Text key={line} style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
          {line}
        </Text>
      ))}
    </View>
  );
}

export default function AllExpensesScreen({ navigation }) {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();
  const groups = useGroups();
  const people = usePeople();
  const currentUser = useCurrentUser();
  const { loading, error } = useGroupsStatus();
  const { reloadGroups } = useExpenseActions();
  const [selected, setSelected] = useState(null);

  // Gruppe verlassen oder gelöscht → zurück auf „All“.
  const groupId = groups.some((g) => g.id === selected) ? selected : null;
  const expenses = collectExpenses(groups, groupId);
  const totals = expenseTotals(expenses, currentUser.id);
  const sections = groupExpensesByDay(expenses);

  const header = (
    <>
      <View style={[styles.header, { paddingTop: insets.top + spacing.l }]}>
        <Text style={styles.title}>All expenses</Text>
        <Text style={styles.subtitle}>All expenses from all your groups</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          style={styles.chipScroll}
        >
          {filterChips(groups).map((chip) => {
            const active = chip.id === groupId;
            return (
              <Pressable
                key={chip.id ?? 'all'}
                onPress={() => setSelected(chip.id)}
                style={[styles.chip, active && styles.chipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                hitSlop={6}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.tiles}>
        <Tile label="Total" lines={moneyLines(totals.total)} />
        <Tile label="Your share" lines={moneyLines(totals.myShare)} />
        <Tile label="Expenses" lines={[String(totals.count)]} />
      </View>

      {error && (
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Could not load your expenses</Text>
          <Text style={styles.noticeText}>{error}</Text>
          <PrimaryButton label="Try again" onPress={reloadGroups} style={styles.noticeButton} />
        </View>
      )}
      {loading && groups.length === 0 && (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      )}
    </>
  );

  return (
    <View style={styles.screen}>
      <SectionList
        testID="allExpenseList"
        sections={sections}
        keyExtractor={(item) => `${item.groupId}-${item.id}`}
        ListHeaderComponent={header}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: aboveTabBar(insets.bottom) + spacing.l }}
        refreshControl={
          <RefreshControl
            refreshing={loading && groups.length > 0}
            onRefresh={reloadGroups}
            tintColor={colors.onDark}
          />
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title.toUpperCase()}</Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.rowWrap}>
            <ExpenseRow
              expense={item}
              currency={item.currency}
              userId={currentUser.id}
              people={people}
              groupName={item.groupName}
              onPress={() =>
                navigation.navigate('ExpenseDetail', { groupId: item.groupId, expenseId: item.id })
              }
            />
          </View>
        )}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.empty}>
              <Feather name="file-text" size={36} color={colors.textMuted} />
              <Text style={styles.noticeTitle}>No expenses yet</Text>
              <Text style={styles.noticeText}>
                Open a group and tap "Add expense" to add the first one.
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.header,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  title: {
    ...typography.title,
    fontSize: 28,
    color: colors.onDark,
    paddingHorizontal: spacing.xl,
  },
  subtitle: {
    ...typography.caption,
    color: colors.onDarkMuted,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.xl,
  },
  chipScroll: {
    marginTop: spacing.l,
  },
  chips: {
    gap: spacing.s,
    paddingHorizontal: spacing.xl,
  },
  chip: {
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.card,
  },
  chipText: {
    ...typography.label,
    color: colors.onDark,
  },
  chipTextActive: {
    color: colors.header,
    fontWeight: '700',
  },
  tiles: {
    flexDirection: 'row',
    gap: spacing.s,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.l,
    marginBottom: spacing.s,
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
  sectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textSubtle,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.l,
    marginBottom: spacing.s,
  },
  rowWrap: {
    paddingHorizontal: spacing.xl,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  notice: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.xl,
    marginHorizontal: spacing.xl,
    marginTop: spacing.l,
    alignItems: 'center',
    gap: spacing.s,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.s,
    paddingHorizontal: spacing.xxl,
    marginTop: spacing.xxl,
  },
  noticeTitle: {
    ...typography.body,
    color: colors.text,
  },
  noticeText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  noticeButton: {
    alignSelf: 'stretch',
    marginTop: spacing.s,
  },
});
