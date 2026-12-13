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
  textMuted: '#94A3B8', // Icons, Platzhalter in Feldern, Rahmen (für Text zu hell)
  textSubtle: '#5F6F86', // grauer Text: Abschnittsüberschriften, inaktive Tabs (5,1:1 auf Weiß)
  background: '#F5F6FA', // App-Hintergrund
  card: '#FFFFFF',
  iconBackground: '#F1F3F7',
  border: '#E2E5F0', // Rahmen von Feldern und Listen (Figma 03)
  warning: '#C2410C', // „Invite pending“ (Figma 03)
  positive: '#10B981', // Flächen und Icons für „you get back“, „you lent“
  negative: '#EF4444', // Flächen und Icons für „you owe“
  positiveText: '#047857', // grüner Text (5,5:1 auf Weiß, WCAG AA)
  negativeText: '#B91C1C', // roter Text (6,5:1 auf Weiß, WCAG AA)
  onDark: '#FFFFFF',
  onDarkMuted: 'rgba(255, 255, 255, 0.72)',
  glass: 'rgba(255, 255, 255, 0.14)', // Kacheln im dunklen Kopfbereich
};

/**
 * Textfarbe eines Betrags nach Vorzeichen (Figma 02: grün, rot, grau).
 * Nutzt die dunkleren Text-Varianten, damit kleine Beträge auf Weiß lesbar bleiben.
 */
export function amountColor(cents) {
  if (cents > 0) return colors.positiveText;
  if (cents < 0) return colors.negativeText;
  return colors.textSubtle;
}
