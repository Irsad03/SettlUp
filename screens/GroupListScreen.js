// Startseite: Begrüßung, Gesamtsaldo, Gruppenliste
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import GroupCard from '../components/GroupCard';
import MemberAvatar from '../components/MemberAvatar';
import PrimaryButton from '../components/PrimaryButton';
import {
  useCurrentUser,
  useExpenseActions,
  useGroups,
  useGroupsStatus,
  usePeople,
} from '../store/ExpenseStore';
import { formatMoney } from '../logic/formatMoney';
import { balanceTotals, myBalance } from '../logic/balanceView';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import { aboveTabBar } from '../theme/layout';
import useStatusBarStyle from '../components/useStatusBarStyle';

function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function GroupListScreen({ navigation }) {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();
  const groups = useGroups();
  const people = usePeople();
  const currentUser = useCurrentUser();
  const { loading, error } = useGroupsStatus();
  const { reloadGroups } = useExpenseActions();
  const balances = groups.map((group) => ({
    group,
    currency: group.currency,
    cents: myBalance(group, currentUser.id),
  }));
  // eine Summe pro Währung
  const totals = balanceTotals(balances, currentUser.defaultCurrency);
  const moneyList = (key, signed = false) =>
    totals.map((t) => formatMoney(t[key], { currency: t.currency, signed })).join(' · ');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: aboveTabBar(insets.bottom) + spacing.l }}
      refreshControl={
        <RefreshControl
          refreshing={loading && groups.length > 0}
          onRefresh={reloadGroups}
          tintColor={colors.onDark}
        />
      }
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.l }]}>
        <View style={styles.greetingRow}>
          <MemberAvatar name={currentUser.name} color={colors.primary} size={44} />
          <View style={styles.greetingText}>
            <Text style={styles.greetingSmall}>{greeting()}</Text>
            <Text style={styles.greetingName}>Hi, {currentUser.name}</Text>
          </View>
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total balance</Text>
          {totals.map((t) => (
            <Text key={t.currency} style={styles.totalAmount} numberOfLines={1} adjustsFontSizeToFit>
              {formatMoney(t.netCents, { currency: t.currency, signed: true })}
            </Text>
          ))}
          <View style={styles.chips}>
            <Text style={styles.chip}>You get {moneyList('getCents')}</Text>
            <Text style={styles.chip}>You owe {moneyList('oweCents')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Your groups</Text>
          <View style={styles.links}>
            <Pressable
              onPress={() => navigation.navigate('JoinGroup')}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={styles.link}>Join with code</Text>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('NewGroup')}
              accessibilityRole="button"
              accessibilityLabel="New group"
              hitSlop={8}
            >
              <Text style={styles.link}>+ New group</Text>
            </Pressable>
          </View>
        </View>

        {loading && groups.length === 0 && (
          <ActivityIndicator style={styles.loader} color={colors.primary} />
        )}

        {error && (
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Could not load your groups</Text>
            <Text style={styles.noticeText}>{error}</Text>
            <PrimaryButton label="Try again" onPress={reloadGroups} style={styles.noticeButton} />
          </View>
        )}

        {!loading && !error && groups.length === 0 && (
          <View style={styles.notice}>
            <Feather name="users" size={32} color={colors.textMuted} />
            <Text style={styles.noticeTitle}>No groups yet</Text>
            <Text style={styles.noticeText}>
              Create a group for your trip, flat or club and start sharing expenses.
            </Text>
            <PrimaryButton
              label="Create group"
              onPress={() => navigation.navigate('NewGroup')}
              style={styles.noticeButton}
            />
          </View>
        )}

        {balances.map(({ group, cents }) => (
          <GroupCard
            key={group.id}
            group={group}
            balanceCents={cents}
            people={people}
            onPress={() => navigation.navigate('GroupDetail', { groupId: group.id })}
          />
        ))}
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
    paddingBottom: 36,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingText: {
    flex: 1,
    marginLeft: spacing.m,
  },
  greetingSmall: {
    ...typography.caption,
    color: colors.onDarkMuted,
  },
  greetingName: {
    ...typography.title,
    fontSize: 20,
    color: colors.onDark,
  },
  totalCard: {
    marginTop: spacing.xxl,
    padding: spacing.xl,
    borderRadius: radius.card,
    backgroundColor: colors.glass,
  },
  totalLabel: {
    ...typography.caption,
    color: colors.onDarkMuted,
  },
  totalAmount: {
    ...typography.hero,
    color: colors.onDark,
    marginTop: spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginTop: spacing.l,
  },
  chip: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.onDark,
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.m,
    paddingVertical: 6,
    overflow: 'hidden',
  },
  body: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.l,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.text,
  },
  links: {
    flexDirection: 'row',
    gap: spacing.l,
  },
  link: {
    ...typography.label,
    color: colors.primary,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  notice: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.s,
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
