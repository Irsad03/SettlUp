/**
 * colors.test.js
 * Prüft, dass farbiger Text auf weißen Karten mindestens 4,5:1 Kontrast hat (WCAG AA).
 * Spec: openspec/changes/fix-review-findings/specs/app-shell/spec.md („Amount display“)
 */
import { amountColor, colors } from '../../theme/colors';

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const channel = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('text colours', () => {
  test.each(['positiveText', 'negativeText', 'textSubtle'])('%s on white reaches 4.5:1', (name) => {
    expect(contrast(colors[name], colors.card)).toBeGreaterThanOrEqual(4.5);
  });

  test.each(['positiveText', 'negativeText', 'textSubtle'])(
    '%s on the screen background reaches 4.5:1',
    (name) => {
      expect(contrast(colors[name], colors.background)).toBeGreaterThanOrEqual(4.5);
    },
  );

  test('balances use the readable text colours (+€64.20, −€12.50, €0.00)', () => {
    expect(amountColor(6420)).toBe(colors.positiveText);
    expect(amountColor(-1250)).toBe(colors.negativeText);
    expect(amountColor(0)).toBe(colors.textSubtle);
  });
});
