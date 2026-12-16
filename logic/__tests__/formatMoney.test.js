// Tests: Beträge formatieren
import { formatMoney } from '../formatMoney';

describe('Requirement: Amount display', () => {
  test('Scenario: Positive balance', () => {
    expect(formatMoney(6420, { signed: true })).toBe('+€64.20');
  });

  test('Scenario: Negative balance', () => {
    expect(formatMoney(-1250, { signed: true })).toBe('−€12.50');
  });

  test('Scenario: Settled balance', () => {
    expect(formatMoney(0, { signed: true })).toBe('€0.00');
  });

  test('thousands separator like Figma 06', () => {
    expect(formatMoney(124860)).toBe('€1,248.60');
  });

  test('rejects fractional cents', () => {
    expect(() => formatMoney(10.5)).toThrow();
  });
});
