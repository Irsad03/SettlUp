/**
 * typography.js
 * Schriftgrößen und -gewichte nach Figma. Vorerst Systemschrift; die Figma-Schrift
 * kann später mit expo-font eingebunden werden (Lizenz in RESOURCES.md eintragen).
 */
export const typography = {
  hero: { fontSize: 40, fontWeight: '800' },
  title: { fontSize: 22, fontWeight: '800' },
  heading: { fontSize: 20, fontWeight: '800' },
  body: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600' },
  caption: { fontSize: 13, fontWeight: '500' },
  tab: { fontSize: 12, fontWeight: '600' },
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
};

export const radius = {
  card: 20,
  tile: 14,
  pill: 999,
};
