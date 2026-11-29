/**
 * suggestCategory.js
 * Schlägt aus dem Titel einer Ausgabe eine Kategorie vor (Figma 11: „Category is suggested
 * from the title“). Vergleicht ganze Wörter (auch Mehrzahl), damit „bar“ nicht in „Barcelona“ trifft.
 * Spec: openspec/changes/add-expenses/specs/expenses/spec.md
 */

export const CATEGORY_IDS = [
  'food',
  'groceries',
  'transport',
  'accommodation',
  'activities',
  'household',
  'other',
];

const KEYWORDS = {
  food: [
    'dinner',
    'lunch',
    'breakfast',
    'brunch',
    'restaurant',
    'pizza',
    'burger',
    'sushi',
    'kebab',
    'tapas',
    'paella',
    'cafe',
    'café',
    'coffee',
    'ice cream',
    'drinks',
    'beer',
    'wine',
    'bar',
    'essen',
    'abendessen',
    'mittagessen',
    'frühstück',
    'kaffee',
    'bier',
    'getränke',
  ],
  groceries: [
    'groceries',
    'grocery',
    'supermarket',
    'mercadona',
    'spar',
    'billa',
    'hofer',
    'lidl',
    'rewe',
    'aldi',
    'mpreis',
    'supermarkt',
    'einkauf',
    'lebensmittel',
  ],
  transport: [
    'car',
    'rental car',
    'taxi',
    'uber',
    'bus',
    'train',
    'flight',
    'fuel',
    'parking',
    'ferry',
    'auto',
    'zug',
    'flug',
    'benzin',
    'tanken',
    'parken',
    'öbb',
    'fähre',
    'maut',
  ],
  accommodation: [
    'airbnb',
    'hotel',
    'hostel',
    'apartment',
    'booking',
    'camping',
    'unterkunft',
    'ferienwohnung',
  ],
  activities: [
    'tour',
    'boat',
    'museum',
    'ski',
    'lift',
    'skipass',
    'cinema',
    'movie',
    'concert',
    'ticket',
    'tickets',
    'kayak',
    'kino',
    'konzert',
    'eintritt',
    'ausflug',
  ],
  household: [
    'cleaning',
    'rent',
    'electricity',
    'internet',
    'household',
    'putzmittel',
    'putz',
    'miete',
    'strom',
    'haushalt',
    'wg',
  ],
};

function words(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9äöüß]+/)
    .filter(Boolean);
}

function matches(titleWords, keyword) {
  const keywordWords = words(keyword);
  for (let i = 0; i + keywordWords.length <= titleWords.length; i += 1) {
    const hit = keywordWords.every((kw, j) => {
      const word = titleWords[i + j];
      return word === kw || word === `${kw}s` || word === `${kw}es`;
    });
    if (hit) return true;
  }
  return false;
}

/**
 * @param {string} title z. B. "Dinner at Can Paco"
 * @returns {string} Kategorie-ID, z. B. "food"; ohne Treffer "other"
 */
export function suggestCategory(title) {
  const titleWords = words(title ?? '');
  if (titleWords.length === 0) return 'other';
  for (const [category, keywords] of Object.entries(KEYWORDS)) {
    if (keywords.some((keyword) => matches(titleWords, keyword))) return category;
  }
  return 'other';
}

/** Nächste Kategorie beim Antippen des Chips (manuelle Korrektur). */
export function nextCategory(category) {
  const index = CATEGORY_IDS.indexOf(category);
  return CATEGORY_IDS[(index + 1) % CATEGORY_IDS.length];
}
