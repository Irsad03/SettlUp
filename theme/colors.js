/**
 * colors.js
 * Farbpalette aus Figma „SettlUp – Final (Presentation)“ (Screens 02 und 06).
 * Werte aus den Screens abgelesen; Namen nach Verwendung, nicht nach Farbton.
 */
export const colors = {
  header: '#312E81', // dunkler Kopfbereich
  primary: '#4F46E5', // Buttons, aktiver Tab, Links
  primarySoft: '#EEF0FF', // Hintergrund für primäre Chips
  text: '#1E1B4B', // Titel, Beträge
  textSecondary: '#64748B', // Untertitel
  textMuted: '#94A3B8', // inaktive Tabs, Abschnittsüberschriften
  background: '#F5F6FA', // App-Hintergrund
  card: '#FFFFFF',
  iconBackground: '#F1F3F7',
  border: '#E2E5F0', // Rahmen von Feldern und Listen (Figma 03)
  warning: '#C2410C', // „Invite pending“ (Figma 03)
  positive: '#10B981', // „you get back“, „you lent“
  negative: '#EF4444', // „you owe“
  onDark: '#FFFFFF',
  onDarkMuted: 'rgba(255, 255, 255, 0.72)',
  glass: 'rgba(255, 255, 255, 0.14)', // Kacheln im dunklen Kopfbereich
};

/** Farbe eines Betrags nach Vorzeichen (Figma 02: grün, rot, grau). */
export function amountColor(cents) {
  if (cents > 0) return colors.positive;
  if (cents < 0) return colors.negative;
  return colors.textMuted;
}
