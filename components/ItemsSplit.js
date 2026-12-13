/**
 * ItemsSplit.js
 * Reiter „Items“ in „Split it“ (Figma 18): Posten von Hand erfassen, einen Posten antippen und
 * dann die Personen, die ihn hatten, oder „All“. Unten der Stand „€62.00 of €96.00 assigned“.
 * Vereinfachung: Antippen statt Drag-and-drop (siehe proposal.md von add-unequal-splits).
 * Der Mülleimer steht in der Zeile des ausgewählten Postens; über den Personen steht, was als
 * Nächstes zu tun ist (fix-review-findings, nach Lehrer-Feedback zur Vorabgabe).
 * Specs: openspec/changes/add-unequal-splits/specs/expense-splitting/spec.md,
 * openspec/changes/fix-review-findings/specs/expense-splitting/spec.md
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import MemberAvatar from './MemberAvatar';
import { formatMoney } from '../logic/formatMoney';
import {
  isAssignedToAll,
  itemsSummary,
  parseAmount,
  toggleAll,
  toggleAssignee,
  totalsByPerson,
} from '../logic/itemSplit';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

let itemCounter = 0;
function newItemId() {
  itemCounter += 1;
  return `item-${Date.now().toString(36)}-${itemCounter}`;
}

export default function ItemsSplit({
  amountCents,
  currency,
  title,
  members,
  items,
  people,
  currentUserId,
  onChangeItems,
}) {
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? null);
  const [adding, setAdding] = useState(items.length === 0);
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const summary = itemsSummary(items, amountCents);
  const totals = totalsByPerson(items);
  // Abgeleitet statt gespeichert: zeigt selectedId auf einen gelöschten Posten, ist nichts gewählt.
  const selected = items.find((item) => item.id === selectedId) ?? null;
  const canAdd = newName.trim() !== '' && parseAmount(newAmount) > 0;
  const name = (id) => (id === currentUserId ? 'You' : people[id].name);
  const money = (cents) => formatMoney(cents, { currency });

  const updateSelected = (change) => {
    if (!selected) return;
    onChangeItems(items.map((item) => (item.id === selected.id ? change(item) : item)));
  };

  const addItem = () => {
    if (!canAdd) return;
    const item = {
      id: newItemId(),
      name: newName.trim(),
      amountCents: parseAmount(newAmount),
      assignedTo: [],
    };
    onChangeItems([...items, item]);
    setSelectedId(item.id);
    setNewName('');
    setNewAmount('');
    setAdding(false);
  };

  const removeItem = (id) => {
    onChangeItems(items.filter((item) => item.id !== id));
    setSelectedId(null);
  };

  let assignTitle = 'TAP AN ITEM ABOVE';
  if (items.length === 0) assignTitle = 'ADD AN ITEM FIRST';
  else if (selected) assignTitle = `ASSIGN "${selected.name.toUpperCase()}"`;

  const progress = amountCents > 0 ? Math.min(1, summary.assignedCents / amountCents) : 0;

  return (
    <View>
      <Text style={styles.hint}>Tap an item, then tap the people who had it</Text>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {title.toUpperCase()} · ITEMS
          </Text>
          <Pressable
            onPress={() => setAdding(true)}
            accessibilityRole="button"
            accessibilityLabel="Add item"
          >
            <Text style={styles.addLink}>+ Add item</Text>
          </Pressable>
        </View>

        {items.map((item) => {
          const isSelected = item.id === selectedId;
          const all = isAssignedToAll(item, members);
          return (
            <View key={item.id} style={[styles.itemRow, isSelected && styles.itemSelected]}>
              <Pressable
                style={styles.itemPress}
                onPress={() => setSelectedId(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Item ${item.name}`}
              >
                <Feather name="more-vertical" size={14} color={colors.textMuted} />
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.assignedTo.length === 0 ? (
                  <Text style={styles.notAssigned}>not assigned</Text>
                ) : all ? (
                  <View style={styles.allChip}>
                    <Feather name="users" size={12} color={colors.primary} />
                    <Text style={styles.allText}>All</Text>
                  </View>
                ) : (
                  <View style={styles.avatars}>
                    {item.assignedTo.map((id, i) => (
                      <MemberAvatar
                        key={id}
                        name={people[id].name}
                        color={people[id].color}
                        size={22}
                        overlap={i > 0}
                      />
                    ))}
                  </View>
                )}
                <Text style={styles.itemAmount}>{money(item.amountCents)}</Text>
              </Pressable>
              {isSelected && (
                <Pressable
                  style={styles.deleteButton}
                  onPress={() => removeItem(item.id)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${item.name}`}
                >
                  <Feather name="trash-2" size={16} color={colors.negativeText} />
                </Pressable>
              )}
            </View>
          );
        })}

        {adding && (
          <View style={styles.addRow}>
            <TextInput
              style={[styles.input, styles.inputName]}
              value={newName}
              onChangeText={setNewName}
              placeholder="Item, e.g. 2x Paella"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Item name"
            />
            <TextInput
              style={[styles.input, styles.inputAmount]}
              value={newAmount}
              onChangeText={setNewAmount}
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              accessibilityLabel="Item amount"
            />
            <Pressable
              style={[styles.addButton, !canAdd && styles.addButtonDisabled]}
              onPress={addItem}
              disabled={!canAdd}
              accessibilityRole="button"
              accessibilityLabel="Save item"
              accessibilityState={{ disabled: !canAdd }}
            >
              <Feather name="check" size={18} color={colors.onDark} />
            </Pressable>
          </View>
        )}

        {items.length === 0 && !adding && <Text style={styles.empty}>No items yet</Text>}
      </View>

      <Text style={styles.sectionTitle}>{assignTitle}</Text>

      <View style={[styles.people, !selected && styles.peopleDisabled]}>
        <Pressable
          style={styles.person}
          onPress={() => updateSelected((item) => toggleAll(item, members))}
          disabled={!selected}
          accessibilityRole="button"
          accessibilityLabel="Assign to All"
          accessibilityState={{ disabled: !selected }}
        >
          <View
            style={[
              styles.allCircle,
              selected && isAssignedToAll(selected, members) && styles.ring,
            ]}
          >
            <Feather name="users" size={20} color={colors.primary} />
          </View>
          <Text style={styles.personName}>All</Text>
          <Text style={styles.personTotal}>shared</Text>
        </Pressable>
        {members.map((id) => {
          const assigned = selected?.assignedTo.includes(id);
          return (
            <Pressable
              key={id}
              style={styles.person}
              onPress={() => updateSelected((item) => toggleAssignee(item, id, members))}
              disabled={!selected}
              accessibilityRole="button"
              accessibilityState={{ selected: !!assigned, disabled: !selected }}
              accessibilityLabel={`Assign to ${name(id)}`}
            >
              <View style={[styles.avatarWrap, assigned && styles.ring]}>
                <MemberAvatar name={people[id].name} color={people[id].color} size={40} />
              </View>
              <Text style={[styles.personName, assigned && styles.personNameActive]}>
                {name(id)}
              </Text>
              <Text style={styles.personTotal}>{money(totals[id] ?? 0)}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.progressText}>
          {money(summary.assignedCents)} of {money(amountCents)} assigned
        </Text>
        <Text
          style={[styles.leftText, summary.leftCents === 0 && summary.complete && styles.leftDone]}
        >
          {summary.leftCents >= 0
            ? `${money(summary.leftCents)} left`
            : `${money(-summary.leftCents)} too much`}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      {summary.unassignedCount === 0 && items.length > 0 && summary.itemsCents !== amountCents && (
        <Text style={styles.warning}>
          The items add up to {money(summary.itemsCents)}, the expense is {money(amountCents)}.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.m,
  },
  card: {
    marginTop: spacing.m,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: radius.card,
    padding: spacing.m,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  cardTitle: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.textSubtle,
    flex: 1,
  },
  addLink: {
    ...typography.label,
    color: colors.primary,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 48,
    paddingHorizontal: spacing.s,
    borderRadius: radius.tile,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  itemPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    minHeight: 48,
  },
  itemSelected: {
    borderColor: '#A5B4FC',
    borderStyle: 'dashed',
    backgroundColor: colors.primarySoft,
  },
  itemName: {
    ...typography.body,
    flex: 1,
    color: colors.text,
  },
  notAssigned: {
    ...typography.caption,
    fontWeight: '600',
    color: '#C2410C',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#FB923C',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.s,
    paddingVertical: 2,
  },
  allChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.s,
    paddingVertical: 3,
  },
  allText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  avatars: {
    flexDirection: 'row',
  },
  itemAmount: {
    ...typography.body,
    color: colors.text,
    minWidth: 72,
    textAlign: 'right',
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  input: {
    ...typography.label,
    color: colors.text,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: radius.tile,
    paddingHorizontal: spacing.m,
    minHeight: 44,
  },
  inputName: {
    flex: 1,
  },
  inputAmount: {
    width: 84,
    textAlign: 'right',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: radius.tile,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDisabled: {
    backgroundColor: colors.textMuted,
  },
  deleteButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    ...typography.caption,
    color: colors.textSubtle,
    textAlign: 'center',
    paddingVertical: spacing.m,
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.textSubtle,
    marginTop: spacing.xl,
  },
  people: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.m,
  },
  peopleDisabled: {
    opacity: 0.4,
  },
  person: {
    alignItems: 'center',
    flex: 1,
  },
  allCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#A5B4FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: {
    borderRadius: 26,
    padding: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  ring: {
    borderColor: colors.primary,
    borderStyle: 'solid',
  },
  personName: {
    ...typography.label,
    color: colors.text,
    marginTop: 4,
  },
  personNameActive: {
    color: colors.primary,
  },
  personTotal: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.l,
  },
  progressText: {
    ...typography.label,
    color: colors.text,
  },
  leftText: {
    ...typography.label,
    color: '#C2410C',
  },
  leftDone: {
    color: colors.positiveText,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.iconBackground,
    marginTop: spacing.s,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  warning: {
    ...typography.caption,
    color: colors.negativeText,
    marginTop: spacing.s,
  },
});
