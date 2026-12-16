// Hinweis „not found“ mit „Go back“
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import { useGroupsStatus } from '../store/ExpenseStore';
import { colors } from '../theme/colors';
import { spacing, typography } from '../theme/typography';

export default function NotFoundState({ message, onBack }) {
  const { loading } = useGroupsStatus();
  if (loading) return <View style={styles.safe} />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <Feather name="search" size={40} color={colors.textMuted} />
        <Text style={styles.message} accessibilityRole="header">
          {message}
        </Text>
        <Text style={styles.note}>It may have been deleted.</Text>
      </View>
      <PrimaryButton label="Go back" onPress={onBack} style={styles.button} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.m,
  },
  message: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
  },
  note: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    marginBottom: spacing.xl,
  },
});
