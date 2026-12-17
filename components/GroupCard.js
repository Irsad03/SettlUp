// Gruppenkarte: Icon, Name, Mitglieder, eigener Saldo
import { Pressable, StyleSheet, Text, View } from 'react-native';
import GroupIcon from './GroupIcon';
import MemberAvatar from './MemberAvatar';
import { amountColor, colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import { formatMoney } from '../logic/formatMoney';

// mehr Avatare passen nicht neben den Saldo
const MAX_AVATARS = 4;

function balanceLabel(cents) {
  if (cents > 0) return 'you get back';
  if (cents < 0) return 'you owe';
  return 'settled up';
}

export default function GroupCard({ group, balanceCents, people, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${group.name}, ${balanceLabel(balanceCents)} ${formatMoney(Math.abs(balanceCents), { currency: group.currency })}`}
    >
      <View style={styles.icon}>
        <GroupIcon icon={group.icon} size={26} color={group.iconColor} />
      </View>

      <View style={styles.middle}>
        <Text style={styles.name} numberOfLines={1}>
          {group.name}
        </Text>
        <View style={styles.members}>
          {group.members.slice(0, MAX_AVATARS).map((memberId, index) => (
            <MemberAvatar
              key={memberId}
              name={people[memberId].name}
              color={people[memberId].color}
              overlap={index > 0}
            />
          ))}
          <Text style={styles.memberCount} numberOfLines={1}>
            {group.members.length} {group.members.length === 1 ? 'person' : 'people'}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={[styles.amount, { color: amountColor(balanceCents) }]}>
          {formatMoney(balanceCents, { currency: group.currency, signed: true })}
        </Text>
        <Text style={styles.balanceLabel}>{balanceLabel(balanceCents)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.l,
    marginBottom: spacing.m,
  },
  pressed: {
    opacity: 0.85,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.l,
  },
  middle: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...typography.body,
    fontSize: 17,
    color: colors.text,
    marginBottom: spacing.s,
  },
  members: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberCount: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.s,
    flexShrink: 1,
  },
  right: {
    alignItems: 'flex-end',
    marginLeft: spacing.s,
    flexShrink: 0,
  },
  amount: {
    ...typography.body,
    fontSize: 17,
  },
  balanceLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
