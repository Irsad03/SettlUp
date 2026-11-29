/**
 * GroupListScreen.js
 * Startseite im Tab „Groups“ (Figma 02): Begrüßung, Gesamtsaldo mit
 * „You get“ / „You owe“ und die Liste der eigenen Gruppen. Tippen öffnet die Gruppe.
 * Daten aus dem ExpenseStore (Salden ändern sich sofort mit neuen Ausgaben); Anlegen und Beitreten kommen mit add-groups
 * und add-group-invites.
 */
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import GroupCard from '../components/GroupCard';
import MemberAvatar from '../components/MemberAvatar';
import { currentUser, myBalance, people } from '../store/mockData';
import { useGroups } from '../store/ExpenseStore';
import { formatMoney } from '../logic/formatMoney';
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
  const balances = groups.map((group) => ({ group, cents: myBalance(group) }));
  const youGet = balances.filter((b) => b.cents > 0).reduce((sum, b) => sum + b.cents, 0);
  const youOwe = balances.filter((b) => b.cents < 0).reduce((sum, b) => sum - b.cents, 0);
  const total = youGet - youOwe;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: aboveTabBar(insets.bottom) + spacing.l }}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.l }]}>
        <View style={styles.greetingRow}>
          <MemberAvatar name={currentUser.name} color={colors.primary} size={44} />
          <View style={styles.greetingText}>
            <Text style={styles.greetingSmall}>{greeting()}</Text>
            <Text style={styles.greetingName}>Hi, {currentUser.name}</Text>
          </View>
          <Pressable style={styles.bell} accessibilityLabel="Notifications">
            <Feather name="bell" size={20} color={colors.onDark} />
          </Pressable>
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total balance</Text>
          <Text style={styles.totalAmount}>{formatMoney(total, { signed: true })}</Text>
          <View style={styles.chips}>
            <Text style={styles.chip}>You get {formatMoney(youGet)}</Text>
            <Text style={styles.chip}>You owe {formatMoney(youOwe)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Your groups</Text>
          <View style={styles.links}>
            <Text style={styles.link}>Join with code</Text>
            <Text style={styles.link}>+ New group</Text>
          </View>
        </View>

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
  bell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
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
});
