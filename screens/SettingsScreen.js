/**
 * SettingsScreen.js
 * Tab „Profile“. add-auth: Name, E-Mail und „Log out“. Währung, Sprache und der Rest von
 * Figma 22 kommen mit add-profile-settings.
 * Spec: openspec/changes/add-auth/specs/auth/spec.md
 */
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MemberAvatar from '../components/MemberAvatar';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../store/AuthStore';
import { OWN_COLOR } from '../logic/memberColors';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import useStatusBarStyle from '../components/useStatusBarStyle';

export default function SettingsScreen() {
  useStatusBarStyle('dark');
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);

  const logOut = async () => {
    setBusy(true);
    try {
      await signOut();
    } catch (e) {
      setBusy(false);
      Alert.alert('Could not log out', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <MemberAvatar name={user.name} color={OWN_COLOR} size={56} />
        <View style={styles.text}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      </View>
      <Text style={styles.note}>Currency, language and more come with the profile settings.</Text>
      <PrimaryButton
        label={busy ? 'Logging out…' : 'Log out'}
        onPress={logOut}
        disabled={busy}
        style={styles.button}
      />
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.l,
    marginTop: spacing.xl,
  },
  text: {
    marginLeft: spacing.l,
    flex: 1,
  },
  name: {
    ...typography.heading,
    color: colors.text,
  },
  email: {
    ...typography.label,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: 2,
  },
  note: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.l,
  },
  button: {
    marginTop: spacing.xxl,
    backgroundColor: colors.negative,
    shadowColor: colors.negative,
  },
});
