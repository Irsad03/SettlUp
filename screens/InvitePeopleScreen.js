/**
 * InvitePeopleScreen.js
 * Invite people (Figma 04, Change add-group-invites): QR-Code und Join-Code der Gruppe
 * („7K4P – 2MXQ“, „Valid for 7 days“), „Share code“ über das Teilen-Menü, „Copy code“ in die
 * Zwischenablage. „Reset code“ sieht nur der Admin. Kein Bestätigen neuer Mitglieder (im Team
 * gestrichen): wer den Code hat, ist sofort Mitglied.
 * Geöffnet über „⋯“ in der Gruppe (GroupDetailScreen).
 * Spec: openspec/changes/add-group-invites/specs/group-invites/spec.md
 */
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import PrimaryButton from '../components/PrimaryButton';
import useStatusBarStyle from '../components/useStatusBarStyle';
import { formatCode, shareCode, shareMessage, validForText } from '../logic/inviteCode';
import { getInviteCode, resetInviteCode } from '../services/inviteService';
import { useGroup } from '../store/ExpenseStore';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function InvitePeopleScreen({ navigation, route }) {
  useStatusBarStyle('dark');
  const { groupId } = route.params;
  const group = useGroup(groupId);
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setInvite(await getInviteCode(groupId));
    } catch (e) {
      setError(e.message);
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  const share = () =>
    Share.share({ message: shareMessage(group?.name ?? 'my group', invite.code) }).catch(() => {});

  const copy = async () => {
    await Clipboard.setStringAsync(shareCode(invite.code));
    setCopied(true);
  };

  const reset = async () => {
    setBusy(true);
    setError(null);
    try {
      setInvite(await resetInviteCode(groupId));
      setCopied(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmReset = () =>
    Alert.alert('Reset code?', 'The old code and QR code stop working right away.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: reset },
    ]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.close}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Feather name="x" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.titleBlock}>
          <Text style={styles.screenTitle}>Invite people</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {group?.name ?? ''}
          </Text>
        </View>
        <View style={styles.closePlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!invite && !error && (
          <ActivityIndicator style={styles.loading} color={colors.primary} />
        )}

        {invite && (
          <>
            <View style={styles.qrCard} accessibilityLabel="QR code">
              <QRCode value={shareCode(invite.code)} size={180} color={colors.text} />
              <Text style={styles.qrHint}>Scan to join</Text>
            </View>

            <Text style={styles.section}>JOIN CODE</Text>
            <View style={styles.codeCard}>
              <Text style={styles.code} accessibilityLabel={`Join code ${formatCode(invite.code)}`}>
                {formatCode(invite.code)}
              </Text>
              <View style={styles.codeFooter}>
                <Text style={styles.valid}>{validForText(invite.expiresAt)}</Text>
                {invite.isAdmin && (
                  <>
                    <Text style={styles.valid}> · </Text>
                    <Pressable
                      onPress={confirmReset}
                      disabled={busy}
                      accessibilityRole="button"
                      accessibilityLabel="Reset code"
                    >
                      <Text style={styles.reset}>{busy ? 'Resetting…' : 'Reset code'}</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </View>

            <View style={styles.buttons}>
              <PrimaryButton label="Share code" onPress={share} style={styles.flex} />
              <Pressable
                style={styles.secondary}
                onPress={copy}
                accessibilityRole="button"
                accessibilityLabel="Copy code"
              >
                <Feather name="copy" size={18} color={colors.primary} />
                <Text style={styles.secondaryText}>Copy code</Text>
              </Pressable>
            </View>
            {copied && <Text style={styles.copied}>Code copied</Text>}

            <View style={styles.note}>
              <Feather name="lock" size={16} color={colors.textSecondary} />
              <Text style={styles.noteText}>
                Only people with this code can join. No email addresses are shared with other
                members.
              </Text>
            </View>
          </>
        )}

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{error}</Text>
            {!invite && (
              <Pressable onPress={load} accessibilityRole="button" accessibilityLabel="Try again">
                <Text style={styles.reset}>Try again</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.m,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: radius.tile,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closePlaceholder: {
    width: 40,
  },
  titleBlock: {
    flex: 1,
    alignItems: 'center',
  },
  screenTitle: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  loading: {
    marginTop: spacing.xxl,
  },
  qrCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xl,
  },
  qrHint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.m,
  },
  section: {
    ...typography.label,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginTop: spacing.xl,
    marginBottom: spacing.s,
  },
  codeCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.l,
  },
  code: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 3,
    color: colors.text,
  },
  codeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.s,
  },
  valid: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  reset: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.m,
    marginTop: spacing.xl,
  },
  secondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    borderRadius: radius.tile + 2,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  secondaryText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.primary,
  },
  copied: {
    ...typography.caption,
    color: colors.positive,
    textAlign: 'center',
    marginTop: spacing.s,
  },
  note: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.xl,
    padding: spacing.l,
    borderRadius: radius.card,
    backgroundColor: colors.iconBackground,
  },
  noteText: {
    ...typography.caption,
    flex: 1,
    color: colors.textSecondary,
  },
  errorBox: {
    alignItems: 'center',
    gap: spacing.s,
    marginTop: spacing.xl,
  },
  error: {
    ...typography.caption,
    color: colors.negative,
    textAlign: 'center',
  },
});
