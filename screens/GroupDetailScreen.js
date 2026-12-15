/**
 * GroupDetailScreen.js
 * Detailseite einer Gruppe (Figma 06): Kopf mit „Total spent“, Mitgliedern und eigenem Saldo,
 * Reiter Expenses / Balances / Stats und die Ausgabenliste nach Tagen. Der Button
 * „Add expense“ öffnet Schritt 1 der neuen Ausgabe.
 * Bekommt nur die groupId über Route-Params (Folie 05).
 * add-expense-storage: Nach unten ziehen lädt Gruppen und Ausgaben aus Supabase neu, damit man
 * sieht, was die anderen Mitglieder eingetragen haben.
 * add-group-invites: der Button oben rechts öffnet Invite people (Figma 04); seit
 * fix-review-findings mit Icon „user-plus“ statt „⋯“, damit klar ist, was er tut.
 * add-balances-screen: Reiter „Balances“ mit Salden und Settle up (Figma 08, components/BalancesTab.js);
 * nach der letzten Zahlung öffnet All square (Figma 09). Dort gibt es keinen „Add expense“-Button.
 * add-statistics: Reiter „Stats“ mit Kategorien, „Paid per person“ und Kennzahlen (Figma 10,
 * components/StatsTab.js). Auch dort kein „Add expense“-Button.
 * add-group-management: Zahnrad oben rechts öffnet Group settings (screens/GroupSettingsScreen.js).
 * Specs: openspec/specs/expenses/spec.md,
 * openspec/specs/group-statistics/spec.md,
 * openspec/changes/add-balances-screen/specs/group-balances/spec.md
 */
import { useState } from 'react';
import { Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import BalancesTab from '../components/BalancesTab';
import ExpenseRow from '../components/ExpenseRow';
import FloatingActionButton from '../components/FloatingActionButton';
import MemberAvatar from '../components/MemberAvatar';
import NotFoundState from '../components/NotFoundState';
import SegmentedControl from '../components/SegmentedControl';
import StatsTab from '../components/StatsTab';
import {
  myBalance,
  useCurrentUser,
  useExpenseActions,
  useGroup,
  useGroupsStatus,
  usePeople,
} from '../store/ExpenseStore';
import { formatMoney } from '../logic/formatMoney';
import { groupExpensesByDay } from '../logic/expenseList';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import { aboveTabBar } from '../theme/layout';
import useStatusBarStyle from '../components/useStatusBarStyle';

const TABS = [
  { value: 'expenses', label: 'Expenses' },
  { value: 'balances', label: 'Balances' },
  { value: 'stats', label: 'Stats' },
];

export default function GroupDetailScreen({ navigation, route }) {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();
  const group = useGroup(route.params.groupId);
  const currentUser = useCurrentUser();
  const people = usePeople();
  const [tab, setTab] = useState('expenses');
  const { loading } = useGroupsStatus();
  const { reloadGroups } = useExpenseActions();

  if (!group) {
    return <NotFoundState message="Group not found" onBack={() => navigation.goBack()} />;
  }

  const totalSpent = group.expenses.reduce((sum, e) => sum + e.amountCents, 0);
  const balance = myBalance(group, currentUser.id);
  const sections = groupExpensesByDay(group.expenses);
  const bottomSpace = aboveTabBar(insets.bottom) + 80;

  const header = (
    <View>
      <View style={[styles.header, { paddingTop: insets.top + spacing.m }]}>
        <View style={styles.topRow}>
          <Pressable
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="chevron-left" size={22} color={colors.onDark} />
          </Pressable>
          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={1}>
              {group.name}
            </Text>
            <Text style={styles.breadcrumb}>Group › {TABS.find((t) => t.value === tab).label}</Text>
          </View>
          <View style={styles.rightButtons}>
            <Pressable
              style={styles.iconButton}
              onPress={() => navigation.navigate('InvitePeople', { groupId: group.id })}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Invite people"
            >
              <Feather name="user-plus" size={20} color={colors.onDark} />
            </Pressable>
            <Pressable
              style={styles.iconButton}
              onPress={() => navigation.navigate('GroupSettings', { groupId: group.id })}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Group settings"
            >
              <Feather name="settings" size={20} color={colors.onDark} />
            </Pressable>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryLeft}>
            <Text style={styles.label}>Total spent</Text>
            <Text style={styles.totalSpent}>
              {formatMoney(totalSpent, { currency: group.currency })}
            </Text>
            <View style={styles.members}>
              {group.members.map((memberId, index) => (
                <MemberAvatar
                  key={memberId}
                  name={people[memberId].name}
                  color={people[memberId].color}
                  size={34}
                  overlap={index > 0}
                />
              ))}
            </View>
          </View>
          <View style={styles.balanceTile}>
            <Text style={styles.label}>Your balance</Text>
            <Text style={styles.balance}>
              {formatMoney(balance, { currency: group.currency, signed: true })}
            </Text>
          </View>
        </View>
      </View>
      <SegmentedControl options={TABS} value={tab} onChange={setTab} filled style={styles.tabs} />
    </View>
  );

  return (
    <View style={styles.screen}>
      {tab === 'expenses' ? (
        <SectionList
          testID="groupExpenseList"
          sections={sections}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={header}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={{ paddingBottom: bottomSpace }}
          refreshControl={
            <RefreshControl
              refreshing={loading}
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
                currency={group.currency}
                userId={currentUser.id}
                people={people}
                onPress={() =>
                  navigation.navigate('ExpenseDetail', { groupId: group.id, expenseId: item.id })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="file-plus" size={36} color={colors.textMuted} />
              <Text style={styles.note}>No expenses yet. Add the first one!</Text>
            </View>
          }
        />
      ) : tab === 'balances' ? (
        <BalancesTab
          group={group}
          people={people}
          currentUserId={currentUser.id}
          header={header}
          bottomSpace={bottomSpace}
          refreshing={loading}
          onRefresh={reloadGroups}
          onAllSquare={(settlement) =>
            navigation.navigate('AllSquare', { groupId: group.id, settlementId: settlement.id })
          }
        />
      ) : (
        <StatsTab
          group={group}
          people={people}
          currentUserId={currentUser.id}
          header={header}
          bottomSpace={bottomSpace}
          refreshing={loading}
          onRefresh={reloadGroups}
        />
      )}

      {tab === 'expenses' && (
        <FloatingActionButton
          label="Add expense"
          bottom={aboveTabBar(insets.bottom) + spacing.m}
          onPress={() => navigation.navigate('AddExpense', { groupId: group.id })}
        />
      )}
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
    paddingHorizontal: spacing.xl,
    paddingBottom: 48,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightButtons: {
    flexDirection: 'row',
    gap: spacing.s,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    ...typography.body,
    fontSize: 18,
    color: colors.onDark,
  },
  breadcrumb: {
    ...typography.caption,
    color: colors.onDarkMuted,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: spacing.xxl,
  },
  summaryLeft: {
    flex: 1,
  },
  label: {
    ...typography.caption,
    color: colors.onDarkMuted,
  },
  totalSpent: {
    ...typography.hero,
    fontSize: 32,
    color: colors.onDark,
    marginVertical: spacing.s,
  },
  members: {
    flexDirection: 'row',
  },
  balanceTile: {
    backgroundColor: colors.glass,
    borderRadius: radius.tile,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
    alignItems: 'flex-end',
  },
  balance: {
    ...typography.title,
    color: colors.onDark,
  },
  tabs: {
    marginHorizontal: spacing.xl,
    marginTop: -28,
    backgroundColor: colors.card,
    elevation: 4,
    shadowColor: colors.text,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.textSubtle,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.l,
    marginBottom: spacing.s,
  },
  rowWrap: {
    paddingHorizontal: spacing.xl,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.m,
    paddingTop: 64,
  },
  note: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
