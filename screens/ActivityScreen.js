// Tab „Activity“: Verlauf nach Tag oder Gruppe, Filter
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import ActivityRow from '../components/ActivityRow';
import FilterChips from '../components/FilterChips';
import GroupSectionHeader from '../components/GroupSectionHeader';
import ViewToggle from '../components/ViewToggle';
import PrimaryButton from '../components/PrimaryButton';
import useStatusBarStyle from '../components/useStatusBarStyle';
import {
  ACTIVITY_FILTERS,
  activityDayTime,
  activityText,
  buildActivity,
  filterActivity,
  formerPayers,
  groupActivityByDay,
  groupActivityByGroup,
} from '../logic/activityFeed';
import { LIST_VIEWS } from '../logic/allExpenses';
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

export default function ActivityScreen({ navigation }) {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();
  const groups = useGroups();
  const people = usePeople();
  const currentUser = useCurrentUser();
  const { loading, error } = useGroupsStatus();
  const { reloadGroups, deleteSettlement } = useExpenseActions();
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('day');
  const [open, setOpen] = useState({});
  const byGroup = view === 'group';
  const toggleGroup = (groupId) => setOpen((o) => ({ ...o, [groupId]: !o[groupId] }));

  function canDeletePayment(payment) {
    return [payment.from, payment.to, payment.createdBy].includes(currentUser.id);
  }

  function askDeletePayment(entry) {
    // gesperrt, sonst hätte eine ehemalige Person wieder einen Saldo
    const group = groups.find((g) => g.id === entry.groupId);
    const former = formerPayers(entry.payment, group.members);
    if (former.length > 0) {
      const names = former.map((id) => people[id]?.name ?? 'Someone').join(', ');
      Alert.alert(
        "Payment can't be deleted",
        `${names} left ${entry.groupName}. The payment stays, so the balances stay settled.`,
      );
      return;
    }
    const { sentence } = activityText(entry, currentUser.id, people);
    Alert.alert(
      'Delete payment?',
      `"${sentence}" in ${entry.groupName} is removed for everyone and the balances are updated.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSettlement(entry.groupId, entry.payment.id);
            } catch (e) {
              Alert.alert('Could not delete the payment', e.message);
            }
          },
        },
      ],
    );
  }

  function onPressEntry(item) {
    if (item.kind === 'expense') {
      return () =>
        navigation.navigate('ExpenseDetail', { groupId: item.groupId, expenseId: item.expense.id });
    }
    if (item.kind === 'payment' && canDeletePayment(item.payment)) {
      return () => askDeletePayment(item);
    }
    return undefined;
  }

  const entries = filterActivity(buildActivity(groups), filter);
  const sections = byGroup
    ? groupActivityByGroup(entries, groups, open)
    : groupActivityByDay(entries);

  const header = (
    <>
      <View style={[styles.header, { paddingTop: insets.top + spacing.l }]}>
        <Text style={styles.title}>Activity</Text>
        <Text style={styles.subtitle}>Everything that happened in your groups</Text>
        <ViewToggle options={LIST_VIEWS} value={view} onChange={setView} style={styles.toggle} />
        <FilterChips options={ACTIVITY_FILTERS} value={filter} onChange={setFilter} />
      </View>

      {error && (
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Could not load your activity</Text>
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
        testID="activityList"
        sections={sections}
        keyExtractor={(item) => item.id}
        extraData={open}
        ListHeaderComponent={header}
        stickySectionHeadersEnabled={false}
        initialNumToRender={20}
        contentContainerStyle={{ paddingBottom: aboveTabBar(insets.bottom) + spacing.l }}
        refreshControl={
          <RefreshControl
            refreshing={loading && groups.length > 0}
            onRefresh={reloadGroups}
            tintColor={colors.onDark}
          />
        }
        renderSectionHeader={({ section }) =>
          byGroup ? (
            <GroupSectionHeader
              title={section.title}
              icon={section.icon}
              countText={`${section.count} ${section.count === 1 ? 'entry' : 'entries'}`}
              open={section.open}
              onPress={() => toggleGroup(section.groupId)}
            />
          ) : (
            <Text style={styles.sectionTitle}>{section.title.toUpperCase()}</Text>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.rowWrap}>
            <ActivityRow
              entry={item}
              userId={currentUser.id}
              people={people}
              onPress={onPressEntry(item)}
              detail={byGroup ? activityDayTime(item.at) : undefined}
            />
          </View>
        )}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.empty}>
              <Feather name="activity" size={36} color={colors.textMuted} />
              <Text style={styles.noticeTitle}>Nothing happened yet</Text>
              <Text style={styles.noticeText}>
                New expenses, payments and members of your groups show up here.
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
    marginBottom: spacing.s,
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
  toggle: {
    marginTop: spacing.l,
    marginHorizontal: spacing.xl,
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
