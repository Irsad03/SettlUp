/**
 * AuthLayout.js
 * Gemeinsamer Rahmen für Sign up und Sign in (Change add-auth): Zurück-Button, Titel,
 * Untertitel, Inhalt scrollbar über der Tastatur, Link unten zum jeweils anderen Screen.
 * Farben, Felder und Buttons wie in Figma 01 und 03.
 */
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import useStatusBarStyle from './useStatusBarStyle';

export default function AuthLayout({ title, subtitle, onBack, footer, children }) {
  useStatusBarStyle('dark');
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={onBack}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="chevron-left" size={22} color={colors.text} />
          </Pressable>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <View style={styles.body}>{children}</View>
          {footer}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.m,
  },
  title: {
    ...typography.title,
    fontSize: 28,
    color: colors.text,
    marginTop: spacing.xxl,
  },
  subtitle: {
    ...typography.label,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: spacing.s,
  },
  body: {
    marginTop: spacing.xxl,
    gap: spacing.m,
  },
});
