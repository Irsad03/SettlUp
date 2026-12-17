// Join group: Code eingeben oder QR scannen, Vorschau, Beitreten
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import GroupIcon from '../components/GroupIcon';
import MemberAvatar from '../components/MemberAvatar';
import PrimaryButton from '../components/PrimaryButton';
import QrScanner from '../components/QrScanner';
import useStatusBarStyle from '../components/useStatusBarStyle';
import { CODE_LENGTH, codeFromQr, isCompleteCode, normalizeCode } from '../logic/inviteCode';
import { PALETTE } from '../logic/memberColors';
import { INVALID_CODE, joinGroup, previewGroup } from '../services/inviteService';
import { useExpenseActions } from '../store/ExpenseStore';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

export default function JoinGroupScreen({ navigation }) {
  useStatusBarStyle('dark');
  const { reloadGroups } = useExpenseActions();
  const inputRef = useRef(null);
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState(null);
  const [checking, setChecking] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState(null);

  // Vorschau laden, ältere Antworten verwerfen
  useEffect(() => {
    setPreview(null);
    setError(null);
    if (code.length < CODE_LENGTH) return undefined;
    if (!isCompleteCode(code)) {
      setError(INVALID_CODE);
      return undefined;
    }
    let current = true;
    setChecking(true);
    previewGroup(code)
      .then((result) => {
        if (!current) return;
        if (result) setPreview(result);
        else setError(INVALID_CODE);
      })
      .catch((e) => current && setError(e.message))
      .finally(() => current && setChecking(false));
    return () => {
      current = false;
    };
  }, [code]);

  // gescannter Text → Code ins Feld
  const onScanned = (data) => {
    setScanning(false);
    const scanned = codeFromQr(data);
    if (scanned) {
      setScanError(null);
      setCode(scanned);
    } else {
      setScanError('This QR code is not a SettlUp join code.');
    }
  };

  const join = async () => {
    setJoining(true);
    setError(null);
    try {
      const groupId = await joinGroup(code);
      await reloadGroups();
      navigation.goBack();
      navigation.navigate('Main', {
        screen: 'Groups',
        params: { screen: 'GroupDetail', params: { groupId } },
      });
    } catch (e) {
      setJoining(false);
      setError(e.message);
    }
  };

  const boxes = Array.from({ length: CODE_LENGTH }, (_, i) => code[i] ?? '');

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
          <Text style={styles.screenTitle}>Join group</Text>
          <Text style={styles.subtitle}>With the code from a member</Text>
        </View>
        <View style={styles.closePlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>ENTER JOIN CODE</Text>
        <Pressable style={styles.boxes} onPress={() => inputRef.current?.focus()}>
          {boxes.map((char, i) => (
            <View key={i} style={styles.boxGroup}>
              {i === 4 && <Text style={styles.dash}>–</Text>}
              <View style={[styles.box, i === code.length && styles.boxActive]}>
                <Text style={styles.boxText}>{char}</Text>
              </View>
            </View>
          ))}
          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            value={code}
            onChangeText={(text) => setCode(normalizeCode(text))}
            autoCapitalize="characters"
            autoCorrect={false}
            autoFocus
            maxLength={CODE_LENGTH + 2}
            accessibilityLabel="Join code"
            caretHidden
          />
        </Pressable>

        <Pressable
          style={styles.scanButton}
          onPress={() => {
            inputRef.current?.blur();
            setScanning(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Scan QR code"
        >
          <MaterialCommunityIcons name="qrcode-scan" size={20} color={colors.primary} />
          <Text style={styles.scanText}>Scan QR code</Text>
        </Pressable>
        {scanError && <Text style={styles.error}>{scanError}</Text>}

        {checking && <ActivityIndicator style={styles.checking} color={colors.primary} />}

        {preview && (
          <>
            <Text style={styles.section}>YOU ARE JOINING</Text>
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.groupIcon}>
                  <GroupIcon icon={preview.icon} size={26} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.groupName}>{preview.name}</Text>
                  <Text style={styles.groupMeta}>
                    Invited by {preview.invitedBy} · {preview.memberCount}{' '}
                    {preview.memberCount === 1 ? 'member' : 'members'}
                  </Text>
                </View>
              </View>
              <View style={styles.avatars}>
                {preview.memberNames.slice(0, 6).map((name, i) => (
                  <MemberAvatar
                    key={`${name}-${i}`}
                    name={name}
                    color={PALETTE[i % PALETTE.length]}
                    size={28}
                    overlap={i > 0}
                  />
                ))}
              </View>
            </View>
            {preview.alreadyMember && (
              <Text style={styles.info}>You are already a member. Join group opens it.</Text>
            )}
          </>
        )}

        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      <QrScanner visible={scanning} onScanned={onScanned} onClose={() => setScanning(false)} />

      <View style={styles.footer}>
        <PrimaryButton
          label={joining ? 'Joining…' : 'Join group'}
          onPress={join}
          disabled={!preview || joining}
        />
      </View>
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
    paddingTop: spacing.l,
    paddingBottom: spacing.xxl,
  },
  section: {
    ...typography.label,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginTop: spacing.xl,
    marginBottom: spacing.s,
  },
  boxes: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
  },
  boxGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    width: 34,
    height: 46,
    marginHorizontal: 2,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.primary,
  },
  boxText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  dash: {
    ...typography.body,
    color: colors.textSubtle,
    marginHorizontal: 4,
  },
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    alignSelf: 'center',
    marginTop: spacing.l,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  scanText: {
    ...typography.label,
    fontWeight: '700',
    color: colors.primary,
  },
  checking: {
    marginTop: spacing.xl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.l,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
  },
  groupIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.tile + 2,
    backgroundColor: colors.iconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupName: {
    ...typography.body,
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },
  groupMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  avatars: {
    flexDirection: 'row',
    marginTop: spacing.m,
    paddingLeft: 6,
  },
  info: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.s,
  },
  error: {
    ...typography.caption,
    color: colors.negativeText,
    textAlign: 'center',
    marginTop: spacing.l,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
    paddingTop: spacing.s,
  },
});
