/**
 * AllSquareScreen.js
 * „All square!“ (Figma 09, Change add-balances-screen): öffnet sich, wenn eine Zahlung die
 * letzte offene Schuld der Gruppe begleicht. Großer Haken mit Konfetti (feste farbige Flächen,
 * keine Animation-Bibliothek), „<Gruppe> is settled.“, Avatare mit Haken, drei Kacheln
 * (Zahlungen, Summe, Tage), „Share with the group“ über das Teilen-Menü und „Back to group“.
 * Wie im Reiter Balances steht 5 Sekunden lang „Payment recorded“ mit „Undo“ da; Undo nimmt die
 * letzte Zahlung zurück und führt zurück zur Gruppe.
 * fix-review-findings: fehlt die Gruppe, „Group not found“ mit „Go back“.
 * Specs: openspec/changes/add-balances-screen/specs/group-balances/spec.md,
 * openspec/changes/fix-review-findings/specs/app-shell/spec.md
 */
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import MemberAvatar from '../components/MemberAvatar';
import NotFoundState from '../components/NotFoundState';
import useStatusBarStyle from '../components/useStatusBarStyle';
import { allSquareSummary } from '../logic/balanceView';
import { formatMoney } from '../logic/formatMoney';
import { useExpenseActions, useGroup, usePeople } from '../store/ExpenseStore';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

// Konfetti wie in Figma 09: Position in Prozent, Farbe, Größe, Drehung.
const CONFETTI = [
  [8, 8, '#6EE7B7', 12, 20], [30, 6, '#F4A261', 12, -10], [48, 9, '#A5B4FC', 10, 30],
  [64, 11, '#F4A261', 8, 0], [88, 12, '#F4A261', 10, 15], [12, 22, '#A5B4FC', 10, -20],
  [22, 26, '#F9A8D4', 12, 10], [66, 15, '#F9A8D4', 10, -30], [82, 16, '#6EE7B7', 10, 0],
  [4, 26, '#A5B4FC', 14, 40], [92, 33, '#F9A8D4', 10, 20], [18, 46, '#F4A261', 12, -15],
  [88, 42, '#6EE7B7', 12, 10], [24, 45, '#A5B4FC', 12, 25], [2, 45, '#F4A261', 10, 0],
  [90, 57, '#6EE7B7', 10, 30], [6, 28, '#6EE7B7', 10, -25], [62, 7, '#A5B4FC', 8, 45],
];

export default function AllSquareScreen({ navigation, route }) {
  useStatusBarStyle('light');
  const group = useGroup(route.params.groupId);
  const people = usePeople();
  const { undoSettlement } = useExpenseActions();
  const { settlementId } = route.params;
  const [canUndo, setCanUndo] = useState(Boolean(settlementId));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!settlementId) return undefined;
    const timer = setTimeout(() => setCanUndo(false), 5000);
    return () => clearTimeout(timer);
  }, [settlementId]);

  if (!group) {
    return <NotFoundState message="Group not found" onBack={() => navigation.goBack()} />;
  }

  const undo = async () => {
    setCanUndo(false);
    try {
      await undoSettlement(group.id, settlementId);
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    }
  };

  const { payments, settledCents, days } = allSquareSummary(group);
  const settled = formatMoney(settledCents, { currency: group.currency });

  const share = () =>
    Share.share({
      message: `${group.name} is settled on SettlUp: ${payments} ${
        payments === 1 ? 'payment' : 'payments'
      }, ${settled}. Nobody owes anybody anything.`,
    }).catch(() => {});

  return (
    <SafeAreaView style={styles.safe}>
      {CONFETTI.map(([left, top, color, size, rotate], i) => (
        <View
          key={i}
          style={[
            styles.confetti,
            {
              left: `${left}%`,
              top: `${top}%`,
              backgroundColor: color,
              width: size,
              height: size * 0.7,
              transform: [{ rotate: `${rotate}deg` }],
            },
          ]}
        />
      ))}

      <View style={styles.center}>
        <View style={styles.ringOuter}>
          <View style={styles.ringInner}>
            <View style={styles.check}>
              <Feather name="check" size={48} color={colors.positive} />
            </View>
          </View>
        </View>

        <Text style={styles.title}>All square!</Text>
        <Text style={styles.text}>
          {group.name} is settled.{'\n'}Nobody owes anybody anything.
        </Text>

        <View style={styles.avatars}>
          {group.members.map((id) => (
            <View key={id} style={styles.avatarWrap}>
              <MemberAvatar name={people[id]?.name ?? '?'} color={people[id]?.color} size={44} />
              <View style={styles.tick}>
                <Feather name="check" size={10} color={colors.onDark} />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.tiles}>
          <View style={styles.tile} accessibilityLabel={`${payments} payments`}>
            <Text style={styles.tileValue}>{payments}</Text>
            <Text style={styles.tileLabel}>{payments === 1 ? 'payment' : 'payments'}</Text>
          </View>
          <View style={styles.tile} accessibilityLabel={`${settled} settled`}>
            <Text style={styles.tileValue}>{settled}</Text>
            <Text style={styles.tileLabel}>settled</Text>
          </View>
          <View style={styles.tile} accessibilityLabel={`${days} days`}>
            <Text style={styles.tileValue}>{days}</Text>
            <Text style={styles.tileLabel}>{days === 1 ? 'day' : 'days'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        {error && <Text style={styles.error}>{error}</Text>}
        {canUndo && (
          <View style={styles.undoBar}>
            <Feather name="check" size={18} color={colors.onDark} />
            <Text style={styles.undoText}>Payment recorded</Text>
            <Pressable onPress={undo} accessibilityRole="button" accessibilityLabel="Undo" hitSlop={8}>
              <Text style={styles.undoButton}>Undo</Text>
            </Pressable>
          </View>
        )}
        <Pressable onPress={share} accessibilityRole="button" accessibilityLabel="Share with the group">
          <Text style={styles.share}>Share with the group</Text>
        </Pressable>
        <Pressable
          style={styles.back}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back to group"
        >
          <Text style={styles.backText}>Back to group</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.header,
  },
  confetti: {
    position: 'absolute',
    borderRadius: 2,
    opacity: 0.9,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  ringOuter: {
    width: 168,
    height: 168,
    borderRadius: 84,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.onDark,
    marginTop: spacing.xl,
  },
  text: {
    ...typography.body,
    color: colors.onDarkMuted,
    textAlign: 'center',
    marginTop: spacing.s,
  },
  avatars: {
    flexDirection: 'row',
    gap: spacing.l,
    marginTop: spacing.xl,
  },
  avatarWrap: {
    borderWidth: 2,
    borderColor: colors.onDark,
    borderRadius: 26,
  },
  tick: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.positive,
    borderWidth: 2,
    borderColor: colors.header,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tiles: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.xl,
  },
  tile: {
    alignItems: 'center',
    backgroundColor: colors.glass,
    borderRadius: radius.tile + 2,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  tileValue: {
    ...typography.body,
    fontSize: 18,
    fontWeight: '800',
    color: colors.onDark,
  },
  tileLabel: {
    ...typography.caption,
    color: colors.onDarkMuted,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.l,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.l,
  },
  error: {
    ...typography.caption,
    color: '#FCA5A5',
    textAlign: 'center',
  },
  undoBar: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.glass,
    borderRadius: radius.card,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  undoText: {
    ...typography.body,
    flex: 1,
    color: colors.onDark,
  },
  undoButton: {
    ...typography.body,
    fontWeight: '800',
    color: '#A5B4FC',
  },
  share: {
    ...typography.body,
    fontWeight: '700',
    color: colors.onDarkMuted,
  },
  back: {
    alignSelf: 'stretch',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingVertical: spacing.l,
  },
  backText: {
    ...typography.body,
    fontWeight: '800',
    color: colors.primary,
  },
});
