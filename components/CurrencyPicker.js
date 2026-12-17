// Währung wählen: Liste der vier Währungen, Feld zum Aufklappen
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CURRENCIES, getCurrency } from '../theme/groupIcons';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

// Liste mit Häkchen bei der gewählten Währung
export function CurrencyOptions({ value, onSelect, style, rowStyle }) {
  return (
    <View style={[styles.list, style]}>
      {CURRENCIES.map((option) => (
        <Pressable
          key={option.code}
          style={[styles.row, rowStyle]}
          onPress={() => onSelect(option.code)}
          accessibilityRole="button"
          accessibilityLabel={option.label}
          accessibilityState={{ selected: option.code === value }}
        >
          <Text style={styles.rowText}>{option.label}</Text>
          {option.code === value && <Feather name="check" size={18} color={colors.primary} />}
        </Pressable>
      ))}
    </View>
  );
}

// Feld mit Beschriftung, klappt die Liste auf
export default function CurrencyPicker({ label, value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const choose = (code) => {
    onChange(code);
    setOpen(false);
  };

  return (
    <>
      <Pressable
        style={styles.field}
        onPress={() => setOpen((o) => !o)}
        disabled={disabled}
        accessibilityRole={disabled ? undefined : 'button'}
        accessibilityLabel={`${label} ${getCurrency(value).label}`}
      >
        <View style={styles.flex}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{getCurrency(value).label}</Text>
        </View>
        {!disabled && (
          <Feather name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textSecondary} />
        )}
      </Pressable>
      {open && !disabled && <CurrencyOptions value={value} onSelect={choose} />}
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.tile + 2,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  value: {
    ...typography.body,
    fontSize: 17,
    color: colors.text,
    marginTop: 2,
  },
  list: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.s,
    paddingHorizontal: spacing.l,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.m,
  },
  rowText: {
    ...typography.label,
    color: colors.text,
  },
});
