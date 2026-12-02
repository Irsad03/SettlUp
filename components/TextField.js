/**
 * TextField.js
 * Eingabefeld mit kleiner Beschriftung darüber, wie „Group name“ in Figma 03.
 * Zeigt optional einen Hinweis darunter (z. B. „At least 6 characters“).
 */
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function TextField({ label, hint, style, inputStyle, ...inputProps }) {
  return (
    <View style={style}>
      <View style={styles.box}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          style={[styles.input, inputStyle]}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={label}
          {...inputProps}
        />
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.card,
    borderRadius: radius.tile + 2,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.l,
    paddingTop: spacing.m,
    paddingBottom: spacing.s,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  input: {
    ...typography.body,
    fontSize: 17,
    color: colors.text,
    paddingVertical: 4,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});
