/**
 * FloatingActionButton.js
 * Schwebender Button „Add expense“ (Figma 06), rechts unten über der Tab-Leiste.
 */
import { Pressable, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { radius, typography } from '../theme/typography';

export default function FloatingActionButton({ label, onPress, bottom }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, { bottom }, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name="plus" size={22} color={colors.onDark} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    elevation: 6,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  pressed: {
    opacity: 0.9,
  },
  label: {
    ...typography.body,
    color: colors.onDark,
  },
});
