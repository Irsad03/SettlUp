/**
 * PieSplit.js
 * Reiter „Pie“ in „Split it“ (Figma 17): Tortendiagramm mit einem Stück pro Person,
 * ziehbare Griffe zwischen den Stücken und darunter die Personen mit Betrag und Prozent.
 * Antippen einer Person nimmt sie heraus oder wieder dazu.
 * Zeichnen mit react-native-svg, Ziehen mit dem PanResponder aus React Native.
 * Spec: openspec/changes/add-unequal-splits/specs/expense-splitting/spec.md
 */
import { useMemo, useRef } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import MemberAvatar from './MemberAvatar';
import { formatMoney } from '../logic/formatMoney';
import { splitByPercent } from '../logic/splitAmount';
import {
  angleToPercent,
  boundariesFromPercents,
  moveBoundary,
  nearestBoundary,
  percentToPoint,
  percentsFromBoundaries,
} from '../logic/pieSplit';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme/typography';

const SIZE = 280;
const CENTER = SIZE / 2;
const OUTER = 100;
const INNER = 62;
const RING = (OUTER + INNER) / 2;
const AVATAR_RING = OUTER + 24;
const HANDLE = 22;

function arcPath(startPct, endPct) {
  // ein voller Kreis lässt sich nicht als einzelner Bogen zeichnen
  const end = endPct - startPct >= 100 ? startPct + 99.999 : endPct;
  const large = end - startPct > 50 ? 1 : 0;
  const o1 = percentToPoint(startPct, OUTER, CENTER, CENTER);
  const o2 = percentToPoint(end, OUTER, CENTER, CENTER);
  const i2 = percentToPoint(end, INNER, CENTER, CENTER);
  const i1 = percentToPoint(startPct, INNER, CENTER, CENTER);
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${OUTER} ${OUTER} 0 ${large} 1 ${o2.x} ${o2.y}`,
    `L ${i2.x} ${i2.y}`,
    `A ${INNER} ${INNER} 0 ${large} 0 ${i1.x} ${i1.y}`,
    'Z',
  ].join(' ');
}

export default function PieSplit({
  amountCents,
  currency,
  members,
  included,
  percents,
  people,
  currentUserId,
  onToggle,
  onChangePercents,
  onDragStateChange,
}) {
  const boundaries = boundariesFromPercents(included, percents);
  const shares = included.length > 0 ? splitByPercent(amountCents, percents) : {};

  // aktuelle Werte für den PanResponder (wird nur einmal erzeugt)
  const latest = useRef({});
  latest.current = { boundaries, included, onChangePercents, onDragStateChange };
  const dragging = useRef(-1);

  // Alle Kinder des Diagramms haben pointerEvents="none", deshalb bezieht sich
  // locationX/locationY immer auf das Diagramm selbst (auch wenn die Seite gescrollt ist).
  const percentAt = (evt) => {
    const dx = evt.nativeEvent.locationX - CENTER;
    const dy = evt.nativeEvent.locationY - CENTER;
    return { percent: angleToPercent(dx, dy), distance: Math.hypot(dx, dy) };
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: (evt) => {
          const { percent, distance } = percentAt(evt);
          if (distance < INNER - 24 || distance > OUTER + 28) return false;
          const index = nearestBoundary(latest.current.boundaries, percent, 7);
          dragging.current = index;
          return index >= 0;
        },
        onMoveShouldSetPanResponder: () => dragging.current >= 0,
        onPanResponderGrant: () => latest.current.onDragStateChange?.(true),
        onPanResponderMove: (evt) => {
          const index = dragging.current;
          if (index < 0) return;
          const { boundaries: current, included: ids, onChangePercents: change } = latest.current;
          const next = moveBoundary(current, index, percentAt(evt).percent);
          if (next[index] !== current[index]) change(percentsFromBoundaries(ids, next));
        },
        onPanResponderRelease: () => {
          dragging.current = -1;
          latest.current.onDragStateChange?.(false);
        },
        onPanResponderTerminate: () => {
          dragging.current = -1;
          latest.current.onDragStateChange?.(false);
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [],
  );

  const nudge = (index, delta) => {
    const next = moveBoundary(boundaries, index, boundaries[index] + delta);
    onChangePercents(percentsFromBoundaries(included, next));
  };

  const edges = [0, ...boundaries, 100];
  const name = (id) => (id === currentUserId ? 'You' : people[id].name);

  return (
    <View>
      <View style={styles.chart} {...responder.panHandlers}>
        <View pointerEvents="none">
          <Svg width={SIZE} height={SIZE}>
            {included.map((id, i) => (
              <Path key={id} d={arcPath(edges[i], edges[i + 1])} fill={people[id].color} />
            ))}
          </Svg>
        </View>

        {included.map((id, i) => {
          const mid = (edges[i] + edges[i + 1]) / 2;
          const label = percentToPoint(mid, RING, CENTER, CENTER);
          const avatar = percentToPoint(mid, AVATAR_RING, CENTER, CENTER);
          return (
            <View key={id} pointerEvents="none" style={StyleSheet.absoluteFill}>
              {percents[id] >= 6 && (
                <Text style={[styles.sliceLabel, { left: label.x - 20, top: label.y - 9 }]}>
                  {percents[id]}%
                </Text>
              )}
              <View style={[styles.avatar, { left: avatar.x - 16, top: avatar.y - 16 }]}>
                <MemberAvatar name={people[id].name} color={people[id].color} size={32} />
              </View>
            </View>
          );
        })}

        {included.length > 1 && (
          <View
            pointerEvents="none"
            style={[
              styles.handle,
              styles.fixedHandle,
              {
                left: CENTER - HANDLE / 2,
                top: CENTER - RING - HANDLE / 2,
              },
            ]}
          />
        )}
        {boundaries.map((b, index) => {
          const p = percentToPoint(b, RING, CENTER, CENTER);
          const left = name(included[index]);
          const right = name(included[index + 1]);
          return (
            <View
              key={`handle-${index}`}
              pointerEvents="none"
              style={[styles.handle, { left: p.x - HANDLE / 2, top: p.y - HANDLE / 2 }]}
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel={`Handle between ${left} and ${right}`}
              accessibilityValue={{ text: `${left} ${percents[included[index]]}%` }}
              accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={(e) =>
                nudge(index, e.nativeEvent.actionName === 'increment' ? 5 : -5)
              }
            />
          );
        })}

        <View pointerEvents="none" style={styles.center}>
          <Text style={styles.centerAmount}>{formatMoney(amountCents, { currency })}</Text>
          <Text style={styles.centerSub}>
            {included.length} {included.length === 1 ? 'person' : 'people'}
          </Text>
        </View>
      </View>

      <Text style={styles.hint}>
        Drag a handle to change shares · tap a person to leave them out
      </Text>

      <View style={styles.grid}>
        {members.map((id) => {
          const on = included.includes(id);
          return (
            <Pressable
              key={id}
              style={[styles.person, !on && styles.personOff]}
              onPress={() => onToggle(id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={name(id)}
            >
              <View
                style={[styles.bar, { backgroundColor: on ? people[id].color : colors.textMuted }]}
              />
              <MemberAvatar name={people[id].name} color={people[id].color} size={30} />
              <View style={styles.personText}>
                <Text style={styles.personName}>{name(id)}</Text>
                <Text style={styles.personAmount}>
                  {on ? `${formatMoney(shares[id], { currency })} · ${percents[id]}%` : 'left out'}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    width: SIZE,
    height: SIZE,
    alignSelf: 'center',
    marginTop: spacing.m,
  },
  sliceLabel: {
    position: 'absolute',
    width: 40,
    textAlign: 'center',
    ...typography.caption,
    fontWeight: '700',
    color: colors.onDark,
  },
  avatar: {
    position: 'absolute',
  },
  handle: {
    position: 'absolute',
    width: HANDLE,
    height: HANDLE,
    borderRadius: HANDLE / 2,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    elevation: 3,
    shadowColor: colors.text,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  fixedHandle: {
    width: 12,
    height: 12,
    marginLeft: 5,
    marginTop: 5,
    borderRadius: 6,
    elevation: 0,
  },
  center: {
    position: 'absolute',
    left: CENTER - INNER,
    top: CENTER - INNER,
    width: INNER * 2,
    height: INNER * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerAmount: {
    ...typography.title,
    color: colors.text,
  },
  centerSub: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.s,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.l,
    rowGap: spacing.s,
  },
  person: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: radius.tile,
    paddingVertical: spacing.m,
    paddingRight: spacing.s,
    overflow: 'hidden',
  },
  personOff: {
    opacity: 0.5,
  },
  bar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 2,
    marginLeft: spacing.s,
  },
  personText: {
    flex: 1,
  },
  personName: {
    ...typography.label,
    color: colors.text,
  },
  personAmount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
