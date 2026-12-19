// Leiste „Payment recorded“ mit Undo
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

// so lange bleibt Undo sichtbar
export const UNDO_MS = 5000;

export default function UndoBar({ label, onUndo, style }) {
  return (
    <View style={[styles.bar, style]}>
      <Feather name="check" size={18} color={colors.onDark} />
      <Text style={styles.text}>{label}</Text>
      <Pressable onPress={onUndo} accessibilityRole="button" accessibilityLabel="Undo" hitSlop={8}>
        <Text style={styles.button}>Undo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.text,
    borderRadius: radius.card,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  text: {
    ...typography.body,
    flex: 1,
    color: colors.onDark,
  },
  button: {
    ...typography.body,
    fontWeight: '800',
    color: colors.primaryLight,
  },
});
