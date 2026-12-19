// Filter-Chips im dunklen Kopf, waagrecht scrollbar
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

// options: [{ value, label }], value null = „All“
export default function FilterChips({ options, value, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chips}
      style={styles.scroll}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value ?? 'all'}
            onPress={() => onChange(option.value)}
            style={[styles.chip, active && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            hitSlop={6}
          >
            <Text style={[styles.text, active && styles.textActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginTop: spacing.m,
  },
  chips: {
    gap: spacing.s,
    paddingHorizontal: spacing.xl,
  },
  chip: {
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.card,
  },
  text: {
    ...typography.label,
    color: colors.onDark,
  },
  textActive: {
    color: colors.header,
    fontWeight: '700',
  },
});
