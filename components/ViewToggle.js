/**
 * ViewToggle.js
 * Kleiner Umschalter im dunklen Kopf von „Activity“ und „All expenses“: „By day“ / „By group“
 * (improve-lists-and-invites).
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function ViewToggle({ options, value, onChange, style }) {
  return (
    <View style={[styles.bar, style]} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.segment, active && styles.active]}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: active }}
            hitSlop={4}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
    padding: 3,
  },
  segment: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.l,
    paddingVertical: 6,
    minHeight: 32,
    justifyContent: 'center',
  },
  active: {
    backgroundColor: colors.onDark,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.onDark,
  },
  labelActive: {
    color: colors.header,
    fontWeight: '700',
  },
});
