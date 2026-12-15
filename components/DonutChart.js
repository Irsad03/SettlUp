/**
 * DonutChart.js
 * Ring-Diagramm für „Spending by category“ (Figma 10): ein Bogen pro Eintrag in dessen Farbe,
 * in der Mitte eine Beschriftung („Total“) und ein Betrag. Gezeichnet mit react-native-svg wie
 * PieSplit, ohne Diagramm-Bibliothek. Ein einziger Eintrag ergibt einen vollen Ring (ein Bogen
 * über 360° lässt sich nicht zeichnen). Sehr kleine Stücke bekommen in der Grafik mindestens 1 %,
 * damit sie sichtbar bleiben; die echten Zahlen stehen in der Legende.
 * Spec: openspec/specs/group-statistics/spec.md
 */
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { percentToPoint } from '../logic/pieSplit';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

const MIN_VISIBLE = 1;
const GAP = 0.6; // kleine Lücke zwischen den Stücken, in Prozent des Kreises

function arcPath(startPct, endPct, size, outer, inner) {
  const c = size / 2;
  const large = endPct - startPct > 50 ? 1 : 0;
  const o1 = percentToPoint(startPct, outer, c, c);
  const o2 = percentToPoint(endPct, outer, c, c);
  const i2 = percentToPoint(endPct, inner, c, c);
  const i1 = percentToPoint(startPct, inner, c, c);
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${outer} ${outer} 0 ${large} 1 ${o2.x} ${o2.y}`,
    `L ${i2.x} ${i2.y}`,
    `A ${inner} ${inner} 0 ${large} 0 ${i1.x} ${i1.y}`,
    'Z',
  ].join(' ');
}

/** Anteile für die Grafik: proportional, kleine Stücke mindestens MIN_VISIBLE, Summe 100. */
function visibleShares(values) {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (total <= 0) return values.map(() => 0);
  const raw = values.map((v) => Math.max((v * 100) / total, MIN_VISIBLE));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => (v * 100) / sum);
}

/**
 * @param {{ key: string, value: number, color: string }[]} segments
 */
export default function DonutChart({ segments, label, value, size = 150, thickness = 26 }) {
  const outer = size / 2;
  const inner = outer - thickness;
  const ring = (outer + inner) / 2;
  const shares = visibleShares(segments.map((s) => s.value));
  let start = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {segments.length === 1 ? (
          <Circle
            cx={outer}
            cy={outer}
            r={ring}
            stroke={segments[0].color}
            strokeWidth={thickness}
            fill="none"
          />
        ) : (
          segments.map((segment, i) => {
            const from = start;
            start += shares[i];
            const gap = Math.min(GAP, shares[i] / 3);
            return (
              <Path
                key={segment.key}
                d={arcPath(from + gap / 2, start - gap / 2, size, outer, inner)}
                fill={segment.color}
              />
            );
          })
        )}
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 34,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  value: {
    ...typography.body,
    fontWeight: '800',
    color: colors.text,
  },
});
