/**
 * AddExpenseScreen.js
 * Neue Ausgabe, Schritt 1 von 2 (Figma 11): Gruppe, wer bezahlt hat, Betrag über das
 * Ziffernfeld und Titel (höchstens 60 Zeichen) mit vorgeschlagener Kategorie.
 * „Next: split …“ führt zu SplitExpenseScreen. Die Karte „Scan receipt“ ist entfernt,
 * weil der Belegscan gestrichen ist (fix-review-findings).
 * Mit `expenseId` in den Route-Params wird eine bestehende Ausgabe bearbeitet.
 * add-receipt-photos: optional ein Belegfoto (components/ReceiptPicker.js). Es reist im Entwurf
 * mit (`draft.receipt`) und wird erst nach dem Speichern in SplitExpenseScreen hochgeladen.
 * Specs: openspec/specs/expenses/spec.md,
 * openspec/changes/fix-review-findings/specs/expenses/spec.md
 */
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import GroupIcon from '../components/GroupIcon';
import MemberAvatar from '../components/MemberAvatar';
import NotFoundState from '../components/NotFoundState';
import PrimaryButton from '../components/PrimaryButton';
import ReceiptPicker from '../components/ReceiptPicker';
import { useReceiptUrl } from '../components/ReceiptViewer';
import { useCurrentUser, useGroup, usePeople } from '../store/ExpenseStore';
import { centsToText, pressKey, textToCents } from '../logic/amountInput';
import { nextCategory, suggestCategory } from '../logic/suggestCategory';
import { formatMoney } from '../logic/formatMoney';
import { getCategory } from '../theme/categories';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import useStatusBarStyle from '../components/useStatusBarStyle';

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '⌫'],
];

function payerLabel(id, meId, people) {
  return id === meId ? 'You paid' : `${people[id].name} paid`;
}

export default function AddExpenseScreen({ navigation, route }) {
  useStatusBarStyle('dark');
  const { groupId, expenseId } = route.params ?? {};
  const group = useGroup(groupId);
  const currentUser = useCurrentUser();
  const people = usePeople();
  const existing = group?.expenses.find((e) => e.id === expenseId);

  const [amountText, setAmountText] = useState(centsToText(existing?.amountCents ?? 0));
  const [title, setTitle] = useState(existing?.title ?? '');
  const [manualCategory, setManualCategory] = useState(existing?.category ?? null);
  const [paidBy, setPaidBy] = useState(existing?.paidBy ?? currentUser.id);
  const [choosingPayer, setChoosingPayer] = useState(false);
  // Neues lokales Foto oder null; `receiptRemoved` merkt, dass das gespeicherte weg soll.
  const [receiptUri, setReceiptUri] = useState(null);
  const [receiptRemoved, setReceiptRemoved] = useState(false);
  const savedReceiptUrl = useReceiptUrl(receiptRemoved ? null : existing?.receiptPath);

  if (!group) {
    return <NotFoundState message="Group not found" onBack={() => navigation.goBack()} />;
  }

  const amountCents = textToCents(amountText);
  const category = manualCategory ?? suggestCategory(title);
  const categoryInfo = getCategory(category);
  const canContinue = amountCents > 0 && title.trim().length > 0;

  let receipt = null;
  if (receiptUri) receipt = { uri: receiptUri };
  else if (receiptRemoved && existing?.receiptPath) receipt = { remove: true };

  const changeReceipt = (uri) => {
    setReceiptUri(uri);
    if (!uri) setReceiptRemoved(true);
  };
  const shownReceipt =
    receiptUri ?? (existing?.receiptPath && !receiptRemoved ? savedReceiptUrl ?? '' : null);

  const next = () => {
    navigation.navigate('SplitExpense', {
      groupId,
      expenseId,
      draft: { title: title.trim(), amountCents, category, paidBy, receipt },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.close}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Feather name="x" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.titleBlock}>
          <Text style={styles.screenTitle}>{existing ? 'Edit expense' : 'New expense'}</Text>
          <Text style={styles.step}>Step 1 of 2</Text>
        </View>
        <View style={styles.closePlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.chips}>
          <View style={styles.chip}>
            <GroupIcon icon={group.icon} size={14} color={colors.primary} />
            <Text style={styles.chipText}>{group.name}</Text>
          </View>
          <Pressable
            style={styles.chip}
            onPress={() => setChoosingPayer((open) => !open)}
            accessibilityRole="button"
            accessibilityLabel={`${payerLabel(paidBy, currentUser.id, people)}, change payer`}
          >
            <MemberAvatar name={people[paidBy].name} color={people[paidBy].color} size={20} />
            <Text style={styles.chipText}>{payerLabel(paidBy, currentUser.id, people)}</Text>
            <Feather name="chevron-down" size={14} color={colors.primary} />
          </Pressable>
        </View>

        {choosingPayer && (
          <View style={styles.payerList}>
            {group.members.map((id) => (
              <Pressable
                key={id}
                style={styles.payerRow}
                onPress={() => {
                  setPaidBy(id);
                  setChoosingPayer(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Paid by ${id === currentUser.id ? 'You' : people[id].name}`}
              >
                <MemberAvatar name={people[id].name} color={people[id].color} size={28} />
                <Text style={styles.payerName}>
                  {id === currentUser.id ? 'You' : people[id].name}
                </Text>
                {id === paidBy && <Feather name="check" size={18} color={colors.primary} />}
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.amountLabel}>Amount</Text>
        <View style={styles.amountRow}>
          <Text style={styles.amount} adjustsFontSizeToFit numberOfLines={1}>
            {formatMoney(amountCents, { currency: group.currency })}
          </Text>
          <View style={styles.caret} />
        </View>

        <View style={styles.titleCard}>
          <View style={styles.titleInputWrap}>
            <Text style={styles.inputLabel}>What was it for?</Text>
            <TextInput
              style={styles.titleInput}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Dinner at Can Paco"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="What was it for?"
              maxLength={60}
              returnKeyType="done"
              showSoftInputOnFocus
            />
          </View>
          <Pressable
            style={[styles.categoryChip, { backgroundColor: categoryInfo.soft }]}
            onPress={() => setManualCategory(nextCategory(category))}
            accessibilityRole="button"
            accessibilityLabel={`Category ${categoryInfo.label}, tap to change`}
          >
            <Text style={[styles.categoryText, { color: categoryInfo.color }]}>
              {categoryInfo.label}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.hint}>
          {manualCategory
            ? 'Tap the category to change it'
            : 'Category is suggested from the title'}
        </Text>

        <ReceiptPicker uri={shownReceipt} onChange={changeReceipt} />

        <View style={styles.keypad}>
          {KEYS.map((row) => (
            <View key={row.join('')} style={styles.keyRow}>
              {row.map((key) => (
                <Pressable
                  key={key}
                  style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
                  onPress={() => setAmountText((text) => pressKey(text, key))}
                  accessibilityRole="button"
                  accessibilityLabel={key === '⌫' ? 'Backspace' : `Key ${key}`}
                >
                  {key === '⌫' ? (
                    <Feather name="delete" size={22} color={colors.text} />
                  ) : (
                    <Text style={styles.keyText}>{key}</Text>
                  )}
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      <PrimaryButton
        label={`Next: split ${formatMoney(amountCents, { currency: group.currency })}`}
        onPress={next}
        disabled={!canContinue}
        style={styles.nextButton}
      />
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
    alignItems: 'center',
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
  closePlaceholder: {
    width: 44,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
  },
  screenTitle: {
    ...typography.body,
    fontSize: 18,
    color: colors.text,
  },
  step: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
  },
  chips: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.s,
    marginTop: spacing.l,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.m,
    minHeight: 36,
  },
  chipText: {
    ...typography.label,
    color: colors.primary,
  },
  payerList: {
    marginTop: spacing.m,
    borderRadius: radius.tile,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.m,
  },
  payerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    minHeight: 48,
  },
  payerName: {
    ...typography.body,
    flex: 1,
    color: colors.text,
  },
  amountLabel: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    fontSize: 52,
    fontWeight: '800',
    color: colors.primary,
  },
  caret: {
    width: 2,
    height: 44,
    marginLeft: 4,
    backgroundColor: colors.text,
  },
  titleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: radius.tile + 2,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    marginTop: spacing.xl,
  },
  titleInputWrap: {
    flex: 1,
  },
  inputLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  titleInput: {
    ...typography.body,
    color: colors.text,
    paddingVertical: 2,
  },
  categoryChip: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.m,
    minHeight: 32,
    justifyContent: 'center',
  },
  categoryText: {
    ...typography.caption,
    fontWeight: '700',
  },
  hint: {
    ...typography.caption,
    color: colors.textSubtle,
    marginTop: spacing.s,
  },
  keypad: {
    marginTop: spacing.xl,
    gap: spacing.s,
  },
  keyRow: {
    flexDirection: 'row',
    gap: spacing.s,
  },
  key: {
    flex: 1,
    minHeight: 52,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPressed: {
    backgroundColor: '#E2E8F0',
  },
  keyText: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.text,
  },
  nextButton: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.l,
  },
});
