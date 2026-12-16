// Maße der schwebenden Tab-Leiste
export const tabBar = {
  height: 72,
  margin: 16,
  radius: 24,
};

// Abstand bis über die Tab-Leiste
export function aboveTabBar(bottomInset) {
  return tabBar.height + tabBar.margin + Math.max(bottomInset, 8);
}
