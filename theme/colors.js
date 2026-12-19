// Farbpalette aus Figma
export const colors = {
  header: '#312E81', // dunkler Kopfbereich
  primary: '#4F46E5', // Buttons, aktiver Tab, Links
  primarySoft: '#EEF0FF', // Hintergrund für primäre Chips
  text: '#1E1B4B', // Titel, Beträge
  textSecondary: '#64748B', // Untertitel
  textMuted: '#94A3B8', // Icons, Platzhalter, Rahmen
  textSubtle: '#5F6F86', // inaktive Tabs, Abschnittsüberschriften
  background: '#F5F6FA', // App-Hintergrund
  card: '#FFFFFF',
  iconBackground: '#F1F3F7',
  border: '#E2E5F0', // Rahmen von Feldern und Listen
  outline: '#E2E8F0', // Rahmen von Karten, Trennlinien
  handle: '#CBD5E1', // Rand der Griffe im Pie
  primaryLight: '#A5B4FC', // gestrichelte Rahmen, Links auf dunkel
  primaryBorder: '#C7D2FE', // Rahmen um primäre Flächen
  positive: '#10B981', // „you get back“, „you lent“
  negative: '#EF4444', // „you owe“
  positiveText: '#047857', // grüner Text (WCAG AA)
  negativeText: '#B91C1C', // roter Text (WCAG AA)
  positiveSoft: '#D1FAE5', // Hintergrund für grüne Chips
  warningText: '#C2410C', // noch nicht zugeteilt
  warningBorder: '#FB923C',
  errorOnDark: '#FCA5A5', // Fehlertext auf dunkel
  onDark: '#FFFFFF',
  onDarkMuted: 'rgba(255, 255, 255, 0.72)',
  glass: 'rgba(255, 255, 255, 0.14)', // Kacheln im dunklen Kopfbereich
};

// Betragsfarbe nach Vorzeichen
export function amountColor(cents) {
  if (cents > 0) return colors.positiveText;
  if (cents < 0) return colors.negativeText;
  return colors.textSubtle;
}
