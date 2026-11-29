/**
 * layout.js
 * Maße der schwebenden Tab-Leiste (Figma 02). Screens nutzen sie, damit Inhalte
 * und der „Add expense“-Button nicht unter der Leiste verschwinden.
 */
export const tabBar = {
  height: 72,
  margin: 16,
  radius: 24,
};

/** Abstand vom unteren Rand bis über die Tab-Leiste. */
export function aboveTabBar(bottomInset) {
  return tabBar.height + tabBar.margin + Math.max(bottomInset, 8);
}
