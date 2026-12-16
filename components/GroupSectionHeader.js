/**
 * GroupSectionHeader.js
 * Kopf einer Gruppe in der Ansicht „By group“ von „Activity“ und „All expenses“
 * (improve-lists-and-invites): Icon, Name, Anzahl und Pfeil. Antippen klappt auf oder zu.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import GroupIcon from './GroupIcon';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function GroupSectionHeader({ title, icon, countText, open, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, open && styles.cardOpen, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${countText}`}
      accessibilityState={{ expanded: open }}
    >
      <View style={styles.iconBox}>
        <GroupIcon icon={icon} size={22} />
      </View>
      <View style={styles.middle}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.count}>{countText}</Text>
      </View>
      <Feather name={open ? 'chevron-up' : 'chevron-down'} size={22} color={colors.textSubtle} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.m,
    marginHorizontal: spacing.xl,
    marginTop: spacing.m,
  },
  cardOpen: {
    marginBottom: spacing.s,
  },
  pressed: {
    opacity: 0.85,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {
    flex: 1,
  },
  title: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  count: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
