// Ansicht „By group“: ein aufklappbarer Abschnitt pro Gruppe

// entries mit groupId; open[groupId] = aufgeklappt
export function sectionsByGroup(entries, groups, open = {}, sort = (list) => list) {
  const sections = [];
  for (const group of groups) {
    const own = entries.filter((e) => e.groupId === group.id);
    if (own.length === 0) continue;
    const isOpen = !!open[group.id];
    sections.push({
      groupId: group.id,
      title: group.name,
      icon: group.icon,
      count: own.length,
      open: isOpen,
      data: isOpen ? sort(own) : [],
    });
  }
  return sections;
}
