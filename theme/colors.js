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
  warning: '#C2410C', // „Invite pending“
  positive: '#10B981', // „you get back“, „you lent“
  negative: '#EF4444', // „you owe“
  positiveText: '#047857', // grüner Text (WCAG AA)
  negativeText: '#B91C1C', // roter Text (WCAG AA)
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
