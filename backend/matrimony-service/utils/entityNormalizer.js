const FILLER_WORDS = new Set(["of", "the", "and", "in", "at", "for", "on"]);

const CANONICAL_GROUPS = {
  country: {
    usa: [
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
    uk: ["uk", "u k", "united kingdom", "britain", "great britain", "england"],
    uae: ["uae", "u a e", "united arab emirates", "dubai", "abu dhabi", "sharjah"],
    india: ["india", "bharat", "hindustan", "ind"],
    canada: ["canada", "can"],
    australia: ["australia", "aus"],
    singapore: ["singapore", "sg"],
    germany: ["germany", "deutschland"],
    china: ["china", "prc"],
    newzealand: ["new zealand", "nz"],
  },
  city: {
    bengaluru: ["bengaluru", "bangalore", "banglore", "bengalore", "blr"],
    mysuru: ["mysuru", "mysore", "mysuru city"],
    mumbai: ["mumbai", "bombay"],
    chennai: ["chennai", "madras"],
    kolkata: ["kolkata", "calcutta"],
    mangaluru: ["mangaluru", "mangalore"],
    hubballi: ["hubballi", "hubli", "hubballi dharwad", "dharwad"],
    belagavi: ["belagavi", "belgaum"],
    shivamogga: ["shivamogga", "shimoga"],
    tumakuru: ["tumakuru", "tumkur"],
    kalaburagi: ["kalaburagi", "gulbarga"],
    hyderabad: ["hyderabad", "hyd", "secunderabad"],
    pune: ["pune", "poona"],
    kochi: ["kochi", "cochin", "ernakulam"],
    thiruvananthapuram: ["thiruvananthapuram", "trivandrum"],
    delhi: ["delhi", "new delhi", "ncr"],
  },
  caste: {
    "brahmin smartha": ["smartha", "smarta", "brahmin smartha", "smartha brahmin", "sankethi", "hoysala karnataka"],
    "brahmin madhwa": ["madhwa", "madhva", "brahmin madhwa", "madhwa brahmin", "madhava"],
    "brahmin iyengar": ["iyengar", "aiyangar", "brahmin iyengar", "sri vaishnava", "vaishnava"],
    "brahmin iyer": ["iyer", "aiyer", "brahmin iyer"],
    "brahmin havyaka": ["havyaka", "havika", "brahmin havyaka"],
    "brahmin deshastha": ["deshastha", "brahmin deshastha"],
    "brahmin chitpavan": ["chitpavan", "kokanastha", "brahmin chitpavan"],
    "brahmin saraswat": ["saraswat", "gaud saraswat", "gowd saraswat", "gsb"],
    "brahmin shivalli": ["shivalli", "kota", "koteshwara", "brahmin shivalli"],
    lingayat: ["lingayat", "veerashaiva", "veerashaiva lingayat"],
  },
  education: {
    "b.tech": ["be", "b e", "btech", "b tech", "bachelor of engineering", "bachelor of technology"],
    "m.tech": ["me", "m e", "mtech", "m tech", "master of engineering", "master of technology"],
    mba: ["mba", "pgdm", "master of business administration"],
    mbbs: ["mbbs", "bachelor of medicine"],
    md: ["md", "ms", "dnb", "doctor of medicine"],
    ca: ["ca", "chartered accountant"],
    mca: ["mca", "master of computer applications"],
    bca: ["bca", "bachelor of computer applications"],
    phd: ["phd", "ph d", "doctorate"],
  },
  marital: {
    unmarried: ["unmarried", "never married", "single"],
    divorced: ["divorced", "divorcee", "annulled"],
    widowed: ["widowed", "widow", "widower"],
    "awaiting divorce": ["awaiting divorce", "separated"],
  },
};

const escapeRegex = (str) => String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeText = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[.,/_-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const stripFillers = (normalized) =>
  normalized
    .split(" ")
    .filter((tok) => tok && !FILLER_WORDS.has(tok))
    .join(" ");

const levenshtein = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);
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

const maxAllowedEdits = (len) => {
  if (len <= 3) return 0;
  if (len <= 6) return 1;
  return 2;
};

const isFuzzyTokenMatch = (a, b) => {
  if (!a || !b) return false;
  if (a === b) return true;
  if (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a))) {
    return true;
  }
  const maxLen = Math.max(a.length, b.length);
  const limit = maxAllowedEdits(maxLen);
  if (limit === 0 || Math.abs(a.length - b.length) > limit) return false;
  return levenshtein(a, b) <= limit;
};

const ALIAS_INDEX = new Map();
const CATEGORY_INDEX = {};

for (const [category, groups] of Object.entries(CANONICAL_GROUPS)) {
  CATEGORY_INDEX[category] = [];
  for (const [canonical, aliases] of Object.entries(groups)) {
    const normalizedAliases = Array.from(
      new Set([canonical, ...aliases].map((item) => normalizeText(item)).filter(Boolean))
    );
    const entry = { category, canonical, aliases: normalizedAliases };
    CATEGORY_INDEX[category].push(entry);
    for (const alias of normalizedAliases) {
      if (!ALIAS_INDEX.has(`${category}:${alias}`)) {
        ALIAS_INDEX.set(`${category}:${alias}`, entry);
      }
      if (!ALIAS_INDEX.has(`*:${alias}`)) {
        ALIAS_INDEX.set(`*:${alias}`, entry);
      }
      const noFiller = stripFillers(alias);
      if (noFiller && !ALIAS_INDEX.has(`${category}:${noFiller}`)) {
        ALIAS_INDEX.set(`${category}:${noFiller}`, entry);
      }
    }
  }
}

const findCanonicalEntry = (rawValue, category) => {
  const norm = normalizeText(rawValue);
  if (!norm) return null;
  const noFiller = stripFillers(norm);

  if (category) {
    const direct =
      ALIAS_INDEX.get(`${category}:${norm}`) || ALIAS_INDEX.get(`${category}:${noFiller}`);
    if (direct) return direct;
  } else {
    const direct = ALIAS_INDEX.get(`*:${norm}`) || ALIAS_INDEX.get(`*:${noFiller}`);
    if (direct) return direct;
  }

  const candidates = category ? CATEGORY_INDEX[category] || [] : Object.values(CATEGORY_INDEX).flat();
  for (const entry of candidates) {
    for (const alias of entry.aliases) {
      if (alias.length >= 4 && isFuzzyTokenMatch(norm, alias)) {
        return entry;
      }
    }
  }
  return null;
};

const resolveCanonicalKey = (rawValue, category) => {
  const entry = findCanonicalEntry(rawValue, category);
  if (entry) return entry.canonical;
  return stripFillers(normalizeText(rawValue));
};

const expandEntityAliases = (rawValue, category) => {
  const norm = normalizeText(rawValue);
  if (!norm) return [];
  const entry = findCanonicalEntry(rawValue, category);
  if (!entry) return [norm];
  return Array.from(new Set([norm, entry.canonical, ...entry.aliases]));
};

const aliasToFlexibleRegexSource = (alias) => {
  const tokens = alias.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "";
  if (tokens.length === 1 && tokens[0].length <= 3) {
    return tokens[0].split("").map((ch) => escapeRegex(ch)).join("\\.?\\s*");
  }
  return tokens.map((tok) => escapeRegex(tok)).join("[\\s.,/-]*");
};

/**
 * Builds a case-insensitive RegExp matching all canonical aliases and flexible punctuation.
 */
const buildAliasRegex = (rawValue, category, { exact = false } = {}) => {
  const aliases = expandEntityAliases(rawValue, category);
  if (aliases.length === 0) return null;
  const parts = aliases.map(aliasToFlexibleRegexSource).filter(Boolean);
  if (parts.length === 0) return null;
  const union = parts.join("|");
  return new RegExp(exact ? `^(${union})$` : `(${union})`, "i");
};

const entitiesMatch = (a, b, category) => {
  const normA = normalizeText(a);
  const normB = normalizeText(b);
  if (!normA || !normB) return false;
  if (normA === normB) return true;

  const entryA = findCanonicalEntry(normA, category);
  const entryB = findCanonicalEntry(normB, category);
  if (entryA && entryB) {
    return entryA.canonical === entryB.canonical;
  }

  const keyA = entryA ? entryA.canonical : stripFillers(normA);
  const keyB = entryB ? entryB.canonical : stripFillers(normB);
  if (keyA && keyB && keyA === keyB) return true;

  const tokensA = keyA.split(" ").filter((t) => t.length >= 2);
  const tokensB = keyB.split(" ").filter((t) => t.length >= 2);
  if (tokensA.length > 0 && tokensB.length > 0) {
    const [smaller, larger] = tokensA.length <= tokensB.length ? [tokensA, tokensB] : [tokensB, tokensA];
    const allMatched = smaller.every((st) => larger.some((lt) => isFuzzyTokenMatch(st, lt)));
    if (allMatched) return true;
  }

  return isFuzzyTokenMatch(keyA, keyB);
};

const scoreFuzzyQuery = (query, fieldValues) => {
  const normQ = stripFillers(normalizeText(query));
  if (!normQ) return 0;

  const expandedQ = expandEntityAliases(normQ);
  const queryTokens = normQ.split(" ").filter(Boolean);
  let best = 0;

  for (const rawField of fieldValues) {
    const normF = normalizeText(rawField);
    if (!normF) continue;
    if (normF === normQ) return 100;
    if (normF.startsWith(normQ)) best = Math.max(best, 92);
    else if (normF.includes(normQ)) best = Math.max(best, 85);

    for (const alias of expandedQ) {
      if (alias.length >= 3 && normF.includes(alias)) {
        best = Math.max(best, 84);
      }
    }

    const fieldTokens = normF.split(" ").filter(Boolean);
    if (queryTokens.length > 0 && fieldTokens.length > 0) {
      let matchedTokens = 0;
      for (const qt of queryTokens) {
        if (fieldTokens.some((ft) => isFuzzyTokenMatch(qt, ft))) {
          matchedTokens++;
        }
      }
      if (matchedTokens === queryTokens.length) {
        best = Math.max(best, 76);
      } else if (matchedTokens > 0) {
        best = Math.max(best, Math.round((matchedTokens / queryTokens.length) * 60));
      }
    }
  }

  return best;
};

module.exports = {
  CANONICAL_GROUPS,
  escapeRegex,
  normalizeText,
  resolveCanonicalKey,
  expandEntityAliases,
  buildAliasRegex,
  entitiesMatch,
  scoreFuzzyQuery,
};
