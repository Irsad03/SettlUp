/**
 * PlaceholderScreen.js
 * Gemeinsamer Platzhalter für Tabs, deren Inhalt in einem späteren Change kommt.
 * Zeigt Titel, Icon und welcher Change den Screen umsetzt.
 */
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing, typography } from '../theme/typography';
import useStatusBarStyle from './useStatusBarStyle';

export default function PlaceholderScreen({ title, icon, note }) {
  useStatusBarStyle('dark');
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.center}>
        <Feather name={icon} size={40} color={colors.textMuted} />
        <Text style={styles.note}>{note}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  title: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.l,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.m,
    paddingBottom: 120,
  },
  note: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
