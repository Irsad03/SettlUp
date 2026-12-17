// Namen prüfen: Person und Gruppe, höchstens 40 Zeichen

export const MAX_NAME = 40;

// Fehlertext oder null
export function nameProblem(text, emptyMessage) {
  const name = String(text ?? '').trim();
  if (name.length === 0) return emptyMessage;
  if (name.length > MAX_NAME) return `Use at most ${MAX_NAME} characters.`;
  return null;
}
