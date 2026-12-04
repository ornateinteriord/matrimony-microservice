export type EntityCategory = "country" | "city" | "caste" | "education" | "marital";

export const STANDARD_COUNTRY_OPTIONS = [
  "India",
  "USA",
  "United Kingdom",
  "UAE",
  "Canada",
  "Australia",
  "Singapore",
  "Germany",
  "China",
  "Any",
];

const FILLER_WORDS = new Set(["of", "the", "and", "in", "at", "for", "on"]);

const CANONICAL_GROUPS: Record<EntityCategory, Record<string, string[]>> = {
  country: {
    USA: [
      "usa",
      "us",
      "u s",
      "u s a",
      "united states",
      "united states of america",
      "united state",
      "united state of america",
      "america",
    ],
    "United Kingdom": ["uk", "u k", "united kingdom", "britain", "great britain", "england"],
    UAE: ["uae", "u a e", "united arab emirates", "dubai", "abu dhabi", "sharjah"],
    India: ["india", "bharat", "hindustan", "ind"],
    Canada: ["canada", "can"],
    Australia: ["australia", "aus"],
    Singapore: ["singapore", "sg"],
    Germany: ["germany", "deutschland"],
    China: ["china", "prc"],
  },
  city: {
    Bengaluru: ["bengaluru", "bangalore", "banglore", "bengalore", "blr"],
    Mysuru: ["mysuru", "mysore"],
    Mumbai: ["mumbai", "bombay"],
    Chennai: ["chennai", "madras"],
    Kolkata: ["kolkata", "calcutta"],
    Mangaluru: ["mangaluru", "mangalore"],
    Hubballi: ["hubballi", "hubli", "dharwad"],
    Belagavi: ["belagavi", "belgaum"],
    Shivamogga: ["shivamogga", "shimoga"],
    Tumakuru: ["tumakuru", "tumkur"],
    Kalaburagi: ["kalaburagi", "gulbarga"],
    Hyderabad: ["hyderabad", "hyd", "secunderabad"],
    Pune: ["pune", "poona"],
    Kochi: ["kochi", "cochin", "ernakulam"],
    Thiruvananthapuram: ["thiruvananthapuram", "trivandrum"],
    Delhi: ["delhi", "new delhi", "ncr"],
  },
  caste: {
    "Brahmin Smartha": ["smartha", "smarta", "brahmin smartha", "smartha brahmin", "sankethi"],
    "Brahmin Madhwa": ["madhwa", "madhva", "brahmin madhwa", "madhwa brahmin", "madhava"],
    "Brahmin Iyengar": ["iyengar", "aiyangar", "brahmin iyengar", "sri vaishnava", "vaishnava"],
    "Brahmin Iyer": ["iyer", "aiyer", "brahmin iyer"],
    "Brahmin Havyaka": ["havyaka", "havika", "brahmin havyaka"],
    "Brahmin Deshastha": ["deshastha", "brahmin deshastha"],
    "Brahmin Chitpavan": ["chitpavan", "kokanastha", "brahmin chitpavan"],
    "Brahmin Saraswat": ["saraswat", "gaud saraswat", "gowd saraswat", "gsb"],
    "Brahmin Shivalli": ["shivalli", "kota", "brahmin shivalli"],
    Lingayat: ["lingayat", "veerashaiva", "veerashaiva lingayat"],
  },
  education: {
    "B.Tech": ["be", "b e", "btech", "b tech", "bachelor of engineering", "bachelor of technology"],
    "M.Tech": ["me", "m e", "mtech", "m tech", "master of engineering", "master of technology"],
    MBA: ["mba", "pgdm", "master of business administration"],
    MBBS: ["mbbs", "bachelor of medicine"],
    MD: ["md", "ms", "dnb", "doctor of medicine"],
    CA: ["ca", "chartered accountant"],
    MCA: ["mca", "master of computer applications"],
    BCA: ["bca", "bachelor of computer applications"],
    PhD: ["phd", "ph d", "doctorate"],
  },
  marital: {
    Unmarried: ["unmarried", "never married", "single"],
    Divorced: ["divorced", "divorcee", "annulled"],
    Widowed: ["widowed", "widow", "widower"],
    "Awaiting Divorce": ["awaiting divorce", "separated"],
  },
};

export const normalizeEntityText = (value: unknown): string =>
  String(value || "")
    .toLowerCase()
    .replace(/[.,/_-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const stripFillers = (normalized: string): string =>
  normalized
    .split(" ")
    .filter((t) => t && !FILLER_WORDS.has(t))
    .join(" ");

const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
};

const isFuzzyTokenMatch = (a: string, b: string): boolean => {
  if (!a || !b) return false;
  if (a === b) return true;
  if (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a))) {
    return true;
  }
  const maxLen = Math.max(a.length, b.length);
  const limit = maxLen <= 3 ? 0 : maxLen <= 6 ? 1 : 2;
  if (limit === 0 || Math.abs(a.length - b.length) > limit) return false;
  return levenshtein(a, b) <= limit;
};

interface CanonicalEntry {
  category: EntityCategory;
  canonical: string;
  aliases: string[];
}

const ALIAS_MAP = new Map<string, CanonicalEntry>();
const CATEGORY_ENTRIES: Record<EntityCategory, CanonicalEntry[]> = {
  country: [],
  city: [],
  caste: [],
  education: [],
  marital: [],
};

for (const [cat, groups] of Object.entries(CANONICAL_GROUPS) as [
  EntityCategory,
  Record<string, string[]>
][]) {
  for (const [canonical, aliases] of Object.entries(groups)) {
    const normalizedAliases = Array.from(
      new Set([canonical, ...aliases].map((x) => normalizeEntityText(x)).filter(Boolean))
    );
    const entry: CanonicalEntry = { category: cat, canonical, aliases: normalizedAliases };
    CATEGORY_ENTRIES[cat].push(entry);
    for (const alias of normalizedAliases) {
      ALIAS_MAP.set(`${cat}:${alias}`, entry);
      const nf = stripFillers(alias);
      if (nf) ALIAS_MAP.set(`${cat}:${nf}`, entry);
    }
  }
}

const findEntry = (value: unknown, category: EntityCategory): CanonicalEntry | null => {
  const norm = normalizeEntityText(value);
  if (!norm) return null;
  const nf = stripFillers(norm);
  const direct = ALIAS_MAP.get(`${category}:${norm}`) || ALIAS_MAP.get(`${category}:${nf}`);
  if (direct) return direct;

  for (const entry of CATEGORY_ENTRIES[category]) {
    for (const alias of entry.aliases) {
      if (alias.length >= 4 && isFuzzyTokenMatch(norm, alias)) {
        return entry;
      }
    }
  }
  return null;
};

/**
 * Normalizes legacy values like "United States of America" to standardized UI display "USA".
 */
export const canonicalizeEntityDisplay = (value: unknown, category: EntityCategory): string => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const entry = findEntry(raw, category);
  return entry ? entry.canonical : raw;
};

/**
 * Checks whether two entity values match via canonical alias, token overlap, or bounded typo tolerance.
 */
export const entitiesMatch = (a: unknown, b: unknown, category: EntityCategory): boolean => {
  const normA = normalizeEntityText(a);
  const normB = normalizeEntityText(b);
  if (!normA || !normB) return false;
  if (normA === normB) return true;

  const entryA = findEntry(normA, category);
  const entryB = findEntry(normB, category);
  if (entryA && entryB) {
    return entryA.canonical.toLowerCase() === entryB.canonical.toLowerCase();
  }

  const keyA = entryA ? normalizeEntityText(entryA.canonical) : stripFillers(normA);
  const keyB = entryB ? normalizeEntityText(entryB.canonical) : stripFillers(normB);
  if (keyA && keyB && keyA === keyB) return true;

  const tokensA = keyA.split(" ").filter((t) => t.length >= 2);
  const tokensB = keyB.split(" ").filter((t) => t.length >= 2);
  if (tokensA.length > 0 && tokensB.length > 0) {
    const [smaller, larger] =
      tokensA.length <= tokensB.length ? [tokensA, tokensB] : [tokensB, tokensA];
    if (smaller.every((st) => larger.some((lt) => isFuzzyTokenMatch(st, lt)))) {
      return true;
    }
  }

  return isFuzzyTokenMatch(keyA, keyB);
};
