/**
 * SegmentedControl.js
 * Umschalter mit mehreren Reitern (Figma 06: Expenses / Balances / Stats,
 * Figma 16: Equal / Pie / Items). Deaktivierte Reiter sind ausgegraut.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function SegmentedControl({ options, value, onChange, filled = false, style }) {
  return (
    <View style={[styles.bar, filled ? styles.barFilled : styles.barCard, style]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            style={[
              styles.segment,
              active && (filled ? styles.activeFilled : styles.activeCard),
              option.disabled && styles.disabled,
            ]}
            disabled={option.disabled}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active, disabled: !!option.disabled }}
            accessibilityLabel={option.label}
          >
            <Text
              style={[styles.label, active && (filled ? styles.labelFilled : styles.labelActive)]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderRadius: radius.tile + 4,
    padding: 5,
  },
  barCard: {
    backgroundColor: colors.card,
    elevation: 4,
    shadowColor: colors.text,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  barFilled: {
    backgroundColor: colors.iconBackground,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: radius.tile,
  },
  activeFilled: {
    backgroundColor: colors.primary,
  },
  activeCard: {
    backgroundColor: colors.card,
    elevation: 2,
    shadowColor: colors.text,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
  },
  labelFilled: {
    color: colors.onDark,
  },
  labelActive: {
    color: colors.primary,
  },
});
