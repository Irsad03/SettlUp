// Ringdiagramm für „Spending by category“
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ringSlicePath } from '../logic/pieSplit';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

const MIN_VISIBLE = 1;
const GAP = 0.6; // Lücke zwischen den Stücken in Prozent

// Anteile für die Grafik, kleine Stücke sichtbar, Summe 100
function visibleShares(values) {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (total <= 0) return values.map(() => 0);
  const raw = values.map((v) => Math.max((v * 100) / total, MIN_VISIBLE));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => (v * 100) / sum);
}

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
                d={ringSlicePath(from + gap / 2, start - gap / 2, outer, outer, inner)}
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
