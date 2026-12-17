// Tests: Join-Codes formatieren und prüfen
import {
  codeFromQr,
  formatCode,
  isCompleteCode,
  normalizeCode,
  shareCode,
  shareMessage,
  validForText,
} from '../inviteCode';

describe('codeFromQr', () => {
  test('the QR text 7K4P-2MXQ becomes the code', () => {
    expect(codeFromQr('7K4P-2MXQ')).toBe('7K4P2MXQ');
    expect(codeFromQr(' 7k4p 2mxq ')).toBe('7K4P2MXQ');
  });

  test('other QR codes are rejected', () => {
    expect(codeFromQr('https://example.com')).toBeNull();
    expect(codeFromQr('7K4P-2MXQ-EXTRA')).toBeNull();
    expect(codeFromQr('O0O0-I1I1')).toBeNull();
    expect(codeFromQr(null)).toBeNull();
  });
});

describe('normalizeCode', () => {
  test('dash and small letters are read as 7K4P2MXQ', () => {
    expect(normalizeCode('7k4p-2mxq')).toBe('7K4P2MXQ');
    expect(normalizeCode(' 7K4P – 2MXQ ')).toBe('7K4P2MXQ');
  });

  test('at most 8 characters', () => {
    expect(normalizeCode('7K4P2MXQZZ')).toBe('7K4P2MXQ');
  });
});

describe('isCompleteCode', () => {
  test('8 allowed characters', () => {
    expect(isCompleteCode('7K4P-2MXQ')).toBe(true);
    expect(isCompleteCode('AAAA-BBBB')).toBe(true);
  });

  test('too short or confusable characters', () => {
    expect(isCompleteCode('7K4P2MX')).toBe(false);
    expect(isCompleteCode('7K4P2MX0')).toBe(false);
    expect(isCompleteCode('7K4P2MXI')).toBe(false);
  });
});

describe('format and share', () => {
  test('Figma 04 shows 7K4P – 2MXQ', () => {
    expect(formatCode('7K4P2MXQ')).toBe('7K4P – 2MXQ');
  });

  test('shared and copied as 7K4P-2MXQ', () => {
    expect(shareCode('7K4P2MXQ')).toBe('7K4P-2MXQ');
    expect(shareMessage('Mallorca Trip', '7K4P2MXQ')).toBe(
      'Join "Mallorca Trip" on SettlUp with the code 7K4P-2MXQ',
    );
  });
});

describe('validForText', () => {
  const now = Date.parse('2026-12-09T12:00:00Z');

  test('fresh code: Valid for 7 days', () => {
    expect(validForText('2026-12-16T12:00:00Z', now)).toBe('Valid for 7 days');
  });

  test('last day and expired', () => {
    expect(validForText('2026-12-09T20:00:00Z', now)).toBe('Valid for 1 day');
    expect(validForText('2026-12-08T12:00:00Z', now)).toBe('Expired');
  });
});
