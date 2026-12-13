/**
 * WelcomeScreen.js
 * Erster Screen ohne Anmeldung (Figma 01 Welcome): Logo, Slogan, Beispielkarte
 * „Mallorca Trip“ und das Blatt „Welcome“ mit „Get started“ (→ Sign up) und
 * „I already have an account“ (→ Sign in).
 * Spec: openspec/changes/add-auth/specs/auth/spec.md
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import GroupIcon from '../components/GroupIcon';
import MemberAvatar from '../components/MemberAvatar';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';
import useStatusBarStyle from '../components/useStatusBarStyle';

// Beispielkarte aus Figma 01, nur Anzeige
const SAMPLE_MEMBERS = [
  { name: 'Emanuel', color: '#4F46E5' },
  { name: 'Anna', color: '#BE4B6E' },
  { name: 'Lisa', color: '#C27A2C' },
  { name: 'Max', color: '#3B6FB6' },
];

export default function WelcomeScreen({ navigation }) {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={[styles.hero, { paddingTop: insets.top + 64 }]}>
        <View style={styles.logo}>
          <MaterialCommunityIcons name="receipt" size={40} color={colors.primary} />
        </View>
        <Text style={styles.appName}>SettlUp</Text>
        <Text style={styles.tagline}>Split group expenses.{'\n'}Fair, simple and transparent.</Text>

        <View style={styles.cardStack}>
          <View style={styles.cardGhost} />
          <View style={styles.card} accessible accessibilityLabel="Example group Mallorca Trip">
            <View style={styles.cardIcon}>
              <GroupIcon icon="sun" size={24} />
            </View>
            <View style={styles.cardMiddle}>
              <Text style={styles.cardName}>Mallorca Trip</Text>
              <View style={styles.cardMembers}>
                {SAMPLE_MEMBERS.map((m, i) => (
                  <MemberAvatar key={m.name} name={m.name} color={m.color} overlap={i > 0} />
                ))}
                <Text style={styles.cardCount}>4 people</Text>
              </View>
            </View>
            <View style={styles.cardRight}>
              <Text style={styles.cardAmount}>+€64.20</Text>
              <Text style={styles.cardCount}>you get back</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xxl }]}>
        <Text style={styles.sheetTitle}>Welcome</Text>
        <Text style={styles.sheetText}>Sign in to see your groups and balances.</Text>
        <PrimaryButton
          label="Get started"
          onPress={() => navigation.navigate('SignUp')}
          style={styles.primary}
        />
        <Pressable
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          onPress={() => navigation.navigate('SignIn')}
          accessibilityRole="button"
          accessibilityLabel="I already have an account"
        >
          <Text style={styles.secondaryLabel}>I already have an account</Text>
        </Pressable>
        <Text style={styles.terms}>By continuing you accept the Terms and Privacy Policy.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.header,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.onDark,
    marginTop: spacing.xl,
  },
  tagline: {
    ...typography.body,
    fontWeight: '500',
    color: colors.onDarkMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.s,
  },
  cardStack: {
    alignSelf: 'stretch',
    marginTop: 48,
  },
  cardGhost: {
    position: 'absolute',
    top: -14,
    left: spacing.l,
    right: spacing.l,
    height: 60,
    borderRadius: radius.card,
    backgroundColor: colors.glass,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing.l,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.l,
  },
  cardMiddle: {
    flex: 1,
  },
  cardName: {
    ...typography.body,
    fontSize: 17,
    color: colors.text,
    marginBottom: spacing.s,
  },
  cardMembers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  cardCount: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.s,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  cardAmount: {
    ...typography.body,
    fontSize: 17,
    color: colors.positiveText,
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl + 4,
  },
  sheetTitle: {
    ...typography.title,
    color: colors.text,
  },
  sheetText: {
    ...typography.label,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: spacing.s,
  },
  primary: {
    marginTop: spacing.xxl,
  },
  secondary: {
    minHeight: 54,
    borderRadius: radius.card,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.m,
  },
  pressed: {
    opacity: 0.85,
  },
  secondaryLabel: {
    ...typography.body,
    color: colors.primary,
  },
  terms: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSubtle,
    textAlign: 'center',
    marginTop: spacing.l,
  },
});
