/**
 * SignUpScreen.js
 * Konto anlegen (Change add-auth): Name, E-Mail, Passwort und „Create account“.
 * Der Button ist erst aktiv, wenn alles passt (logic/authForm.js). Verlangt Supabase eine
 * Bestätigung per E-Mail, sagt die App das und öffnet Sign in.
 * Spec: openspec/changes/add-auth/specs/auth/spec.md
 */
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import AuthLayout from '../components/AuthLayout';
import PrimaryButton from '../components/PrimaryButton';
import TextField from '../components/TextField';
import { useAuth } from '../store/AuthStore';
import { MAX_NAME, MIN_PASSWORD, signUpProblems } from '../logic/authForm';
import { colors } from '../theme/colors';
import { spacing, typography } from '../theme/typography';

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const problems = signUpProblems({ name, email, password });
  const ready = Object.keys(problems).length === 0;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await signUp({ name, email, password });
      if (result.needsConfirmation) {
        setBusy(false);
        Alert.alert(
          'Check your inbox',
          `We sent a link to ${email.trim()}. Open it to confirm your email, then sign in.`,
        );
        navigation.replace('SignIn', { email: email.trim() });
      }
      // Mit Session wechselt App.js von selbst zu den Tabs.
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Your friends see this name in shared groups."
      onBack={() => navigation.goBack()}
      footer={
        <Pressable
          onPress={() => navigation.replace('SignIn', { email: email.trim() })}
          accessibilityRole="button"
          style={styles.switch}
        >
          <Text style={styles.switchText}>
            Already have an account? <Text style={styles.switchLink}>Sign in</Text>
          </Text>
        </Pressable>
      }
    >
      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="e.g. Emanuel"
        autoComplete="name"
        textContentType="name"
        maxLength={MAX_NAME}
      />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        hint={password.length < MIN_PASSWORD ? problems.password : null}
      />
      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
      <PrimaryButton
        label={busy ? 'Creating account…' : 'Create account'}
        onPress={submit}
        disabled={!ready || busy}
        style={styles.button}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  error: {
    ...typography.label,
    color: colors.negativeText,
  },
  button: {
    marginTop: spacing.s,
  },
  switch: {
    marginTop: spacing.xxl,
    alignItems: 'center',
  },
  switchText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  switchLink: {
    color: colors.primary,
    fontWeight: '700',
  },
});
