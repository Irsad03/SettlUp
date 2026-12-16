/**
 * ActivityRow.js
 * Eine Zeile im Tab „Activity“ (Figma 20): Avatar der Person, Satz („Anna added Dinner at
 * Can Paco“), darunter „Mallorca Trip · 19:42“, rechts Betrag und Wort („−€24.00 you owe“).
 * Texte und Farben kommen aus logic/activityFeed.js. Antippbar sind Ausgaben und eigene Zahlungen.
 * improve-lists-and-invites: detail ersetzt die zweite Zeile (in „By group“: „12 Jun · 19:42“).
 * Spec: openspec/specs/activity/spec.md
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MemberAvatar from './MemberAvatar';
import { activityText } from '../logic/activityFeed';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

const TONE_COLOR = {
  positive: colors.positiveText,
  negative: colors.negativeText,
  neutral: colors.text,
};

export default function ActivityRow({ entry, userId, people, onPress, detail }) {
  const base = activityText(entry, userId, people);
  const text = detail ? { ...base, detail } : base;
  const person = people[entry.actorId] ?? { name: '?', color: colors.textMuted };
  const label = [text.sentence, text.detail, text.amountText, text.amountWord]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, pressed && onPress && styles.pressed]}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
    >
      <MemberAvatar name={person.name} color={person.color} size={40} />
      <View style={styles.middle}>
        <Text style={styles.sentence} numberOfLines={2}>
          {text.sentence}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {text.detail}
        </Text>
      </View>
      {text.amountText && (
        <View style={styles.right}>
          <Text style={[styles.amount, { color: TONE_COLOR[text.tone] }]}>{text.amountText}</Text>
          {text.amountWord && <Text style={styles.word}>{text.amountWord}</Text>}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.m,
    marginBottom: spacing.m,
    gap: spacing.m,
  },
  pressed: {
    opacity: 0.85,
  },
  middle: {
    flex: 1,
  },
  sentence: {
    ...typography.label,
    fontWeight: '600',
    color: colors.text,
  },
  detail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    ...typography.body,
    fontWeight: '700',
  },
  word: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
