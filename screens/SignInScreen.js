/**
 * SignInScreen.js
 * Anmelden mit E-Mail und Passwort (Change add-auth). Falsche Daten zeigen
 * „Email or password is wrong“, die E-Mail bleibt stehen.
 * Spec: openspec/changes/add-auth/specs/auth/spec.md
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import AuthLayout from '../components/AuthLayout';
import PrimaryButton from '../components/PrimaryButton';
import TextField from '../components/TextField';
import { useAuth } from '../store/AuthStore';
import { canSignIn } from '../logic/authForm';
import { colors } from '../theme/colors';
import { spacing, typography } from '../theme/typography';

export default function SignInScreen({ navigation, route }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn({ email, password });
      // App.js wechselt von selbst zu den Tabs.
    } catch (e) {
      setError(e.message);
      setPassword('');
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Welcome back! Your groups are waiting."
      onBack={() => navigation.goBack()}
      footer={
        <Pressable
          onPress={() => navigation.replace('SignUp')}
          accessibilityRole="button"
          style={styles.switch}
        >
          <Text style={styles.switchText}>
            New here? <Text style={styles.switchLink}>Create account</Text>
          </Text>
        </Pressable>
      }
    >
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
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={() => canSignIn({ email, password }) && submit()}
      />
      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
      <PrimaryButton
        label={busy ? 'Signing in…' : 'Sign in'}
        onPress={submit}
        disabled={!canSignIn({ email, password }) || busy}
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
