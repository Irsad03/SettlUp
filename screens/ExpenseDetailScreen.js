// Detail einer Ausgabe: Betrag, Zahler, Anteile, Beleg, Bearbeiten, Löschen
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import CategoryIcon from '../components/CategoryIcon';
import MemberAvatar from '../components/MemberAvatar';
import NotFoundState from '../components/NotFoundState';
import ReceiptViewer from '../components/ReceiptViewer';
import { useCurrentUser, useExpenseActions, useGroup, usePeople } from '../store/ExpenseStore';
import { formatMoney } from '../logic/formatMoney';
import { formatDay } from '../logic/expenseList';
import { formerParticipants } from '../logic/splitSummary';
import { getCategory } from '../theme/categories';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import { aboveTabBar } from '../theme/layout';
import useStatusBarStyle from '../components/useStatusBarStyle';

const SPLIT_LABELS = {
  equal: 'Split equally',
  pie: 'Split by shares',
  items: 'Split by items',
};

export default function ExpenseDetailScreen({ navigation, route }) {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();
  const { groupId, expenseId } = route.params;
  const group = useGroup(groupId);
  const { deleteExpense } = useExpenseActions();
  const currentUser = useCurrentUser();
  const people = usePeople();
  const personName = (id) => (id === currentUser.id ? 'You' : people[id].name);
  const expense = group?.expenses.find((e) => e.id === expenseId);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (deleteError) scrollRef.current?.scrollToEnd({ animated: true });
  }, [deleteError]);

  if (!expense) {
    // nur fremdes Löschen zeigt „not found“
    if (deleting) return null;
    return <NotFoundState message="Expense not found" onBack={() => navigation.goBack()} />;
  }

  const remove = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteExpense(groupId, expenseId, expense.receiptPath ?? null);
      navigation.goBack();
    } catch (error) {
      setDeleteError(error.message);
      setDeleting(false);
    }
  };

  const currency = group.currency;
  const payer = people[expense.paidBy];
  // Ehemalige: Anteile zeigen, aber sperren, sonst bekämen sie wieder einen Saldo
  const former = formerParticipants(expense, group.members);
  const locked = former.length > 0;
  const everyone = [...group.members, ...former];
  const shareRows = everyone
    .filter((id) => expense.shares[id] !== undefined)
    .map((id) => ({ id, cents: expense.shares[id] }));

  const confirmDelete = () => {
    Alert.alert(
      'Delete expense?',
      `"${expense.title}" will be removed for everyone in the group.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: remove,
        },
      ],
    );
  };

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: aboveTabBar(insets.bottom) + spacing.l }}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.m }]}>
        <View style={styles.topRow}>
          <Pressable
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="chevron-left" size={22} color={colors.onDark} />
          </Pressable>
          <Text style={styles.headerTitle}>Expense</Text>
          {locked ? (
            <View style={styles.iconPlaceholder} />
          ) : (
            <Pressable
              style={styles.iconButton}
              onPress={() => navigation.navigate('AddExpense', { groupId, expenseId })}
              accessibilityRole="button"
              accessibilityLabel="Edit expense"
            >
              <Feather name="edit-2" size={18} color={colors.onDark} />
            </Pressable>
          )}
        </View>

        <View style={styles.hero}>
          <CategoryIcon category={expense.category} size={64} onDark />
          <Text style={styles.title}>{expense.title}</Text>
          <Text style={styles.amount}>{formatMoney(expense.amountCents, { currency })}</Text>
          <Text style={styles.meta}>
            {formatDay(expense.spentAt, { withYear: true })} · {getCategory(expense.category).label}
          </Text>
        </View>
      </View>

      <View style={styles.paidCard}>
        <MemberAvatar name={payer.name} color={payer.color} size={40} />
        <View style={styles.paidText}>
          <Text style={styles.small}>Paid by</Text>
          <Text style={styles.payer}>{personName(expense.paidBy)}</Text>
        </View>
        <Text style={styles.splitChip}>{SPLIT_LABELS[expense.splitMode] ?? 'Split'}</Text>
      </View>

      <Text style={styles.sectionTitle}>SPLIT</Text>
      <View style={styles.card}>
        {shareRows.map(({ id, cents }) => (
          <View key={id} style={styles.shareRow}>
            <MemberAvatar name={people[id].name} color={people[id].color} size={32} />
            <Text style={styles.shareName}>{personName(id)}</Text>
            {expense.splitMode === 'pie' && expense.percents?.[id] !== undefined && (
              <Text style={styles.percent}>{expense.percents[id]}%</Text>
            )}
            <Text style={styles.shareAmount}>{formatMoney(cents, { currency })}</Text>
          </View>
        ))}
      </View>

      {expense.splitMode === 'items' && expense.items?.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>ITEMS</Text>
          <View style={styles.card}>
            {expense.items.map((item) => (
              <View key={item.id} style={styles.shareRow}>
                <View style={styles.itemText}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPeople}>
                    {item.assignedTo.length === everyone.length
                      ? 'All'
                      : item.assignedTo.map(personName).join(', ')}
                  </Text>
                </View>
                <Text style={styles.shareAmount}>
                  {formatMoney(item.amountCents, { currency })}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}

      {expense.receiptPath && (
        <View style={styles.receipt}>
          <ReceiptViewer path={expense.receiptPath} version={expense.receiptVersion} />
        </View>
      )}

      {deleteError && (
        <Text style={styles.deleteError} accessibilityRole="alert">
          {deleteError}
        </Text>
      )}
      {locked ? (
        <Text style={styles.locked}>
          {former.map(personName).join(', ')} left the group. This expense can&apos;t be changed or
          deleted anymore, so the balances stay settled.
        </Text>
      ) : (
        <Pressable
          style={[styles.delete, deleting && styles.deleteBusy]}
          onPress={confirmDelete}
          disabled={deleting}
          accessibilityRole="button"
          accessibilityLabel="Delete expense"
          accessibilityState={{ disabled: deleting }}
        >
          <Feather name="trash-2" size={18} color={colors.negative} />
          <Text style={styles.deleteText}>{deleting ? 'Deleting…' : 'Delete expense'}</Text>
        </Pressable>
      )}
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
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPlaceholder: {
    width: 44,
  },
  headerTitle: {
    ...typography.body,
    fontSize: 18,
    color: colors.onDark,
  },
  hero: {
    alignItems: 'center',
    marginTop: spacing.l,
    gap: spacing.s,
  },
  title: {
    ...typography.heading,
    color: colors.onDark,
    marginTop: spacing.s,
    textAlign: 'center',
  },
  amount: {
    ...typography.hero,
    color: colors.onDark,
  },
  meta: {
    ...typography.caption,
    color: colors.onDarkMuted,
  },
  paidCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    marginHorizontal: spacing.xl,
    marginTop: -32,
    padding: spacing.l,
    gap: spacing.m,
    elevation: 4,
    shadowColor: colors.text,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  paidText: {
    flex: 1,
  },
  small: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  payer: {
    ...typography.body,
    fontSize: 18,
    color: colors.text,
  },
  splitChip: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.positiveText,
    backgroundColor: colors.positiveSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.m,
    paddingVertical: 6,
    overflow: 'hidden',
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.textSubtle,
    marginHorizontal: spacing.xl,
    marginTop: spacing.xxl,
    marginBottom: spacing.s,
  },
  receipt: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.s,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    marginHorizontal: spacing.xl,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
  },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.m,
    gap: spacing.m,
  },
  shareName: {
    ...typography.body,
    flex: 1,
    color: colors.text,
  },
  shareAmount: {
    ...typography.body,
    color: colors.text,
  },
  percent: {
    ...typography.label,
    color: colors.textSecondary,
    marginRight: spacing.s,
  },
  itemText: {
    flex: 1,
  },
  itemName: {
    ...typography.body,
    color: colors.text,
  },
  itemPeople: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  delete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    marginTop: spacing.xxl,
    minHeight: 48,
  },
  deleteText: {
    ...typography.label,
    color: colors.negativeText,
  },
  locked: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.xxl,
  },
  deleteBusy: {
    opacity: 0.6,
  },
  deleteError: {
    ...typography.label,
    color: colors.negativeText,
    textAlign: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.l,
  },
});
