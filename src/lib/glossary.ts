const VERDICT =
  /\b(cancer|malignant|malignancy|carcinoma|metastasis|metastatic|tumor|tumour)\b|second opinion/i;

const BLOCKED_WORDS = new Set([
  "the",
  "and",
  "or",
  "a",
  "an",
  "of",
  "to",
  "in",
  "on",
  "for",
  "with",
  "is",
  "are",
  "was",
  "were",
  "be",
  "this",
  "that",
  "from",
  "by",
  "at",
  "as",
  "it",
  "its",
]);

const STOP = new Set([
  ...BLOCKED_WORDS,
  "there",
  "their",
  "these",
  "those",
  "have",
  "has",
  "had",
  "been",
  "being",
  "into",
  "over",
  "under",
  "after",
  "before",
  "about",
  "than",
  "then",
  "also",
  "only",
  "such",
  "other",
  "some",
  "any",
  "each",
  "both",
  "most",
  "more",
  "very",
  "just",
  "not",
  "but",
  "which",
  "while",
  "where",
  "when",
  "what",
  "who",
  "whom",
  "whose",
  "will",
  "would",
  "could",
  "should",
  "may",
  "might",
  "must",
  "can",
  "did",
  "does",
  "doing",
  "done",
  "left",
  "right",
  "upper",
  "lower",
  "mild",
  "small",
  "large",
  "prior",
  "typed",
  "note",
  "notes",
  "present",
  "noted",
  "described",
  "called",
  "report",
  "reports",
  "impression",
  "findings",
  "finding",
  "study",
  "patient",
  "history",
  "clinical",
  "shows",
  "shown",
  "seen",
  "within",
  "without",
  "normal",
  "limits",
  "range",
  "value",
  "result",
  "results",
  "focus",
  "base",
  "lobe",
  "segment",
  "tissue",
  "surrounding",
  "mentioned",
  "unchanged",
  "desk",
  "smaller",
  "comparison",
]);

export type GlossaryTerm = { word: string; plain: string };

export type ExplainResult = {
  explained: string;
  matched: string[];
  untouched: string[];
};

export function plainTextIsSafe(plain: string) {
  return !VERDICT.test(plain);
}

export function normalizeWord(raw: string) {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

export function wordIsStorable(word: string) {
  if (!/^[a-z0-9]+(?:[ -][a-z0-9]+)*$/.test(word)) return false;
  if (word.length < 3 || word.length > 80) return false;
  const parts = word.split(/[ -]/);
  if (parts.some((part) => BLOCKED_WORDS.has(part))) return false;
  return true;
}

export function looksLikeImage(text: string) {
  const trimmed = text.trim();
  if (/data:image\//i.test(trimmed)) return true;
  if (/^(\u0089PNG|GIF8|\xff\xd8\xff)/.test(trimmed)) return true;
  if (trimmed.startsWith("DICM") || /\bbegin\s+644\b/i.test(trimmed)) return true;
  return false;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function explainReport(original: string, terms: GlossaryTerm[]): ExplainResult {
  const active = terms
    .map((term) => ({ word: normalizeWord(term.word), plain: term.plain.trim() }))
    .filter((term) => term.word && term.plain && plainTextIsSafe(term.plain) && wordIsStorable(term.word))
    .sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));

  const unique: GlossaryTerm[] = [];
  const seen = new Set<string>();
  for (const term of active) {
    if (seen.has(term.word)) continue;
    seen.add(term.word);
    unique.push(term);
  }

  if (unique.length === 0) {
    return { explained: original, matched: [], untouched: leftoverWords(original, new Set()) };
  }

  const pattern = new RegExp(`\\b(?:${unique.map((term) => escapeRegExp(term.word)).join("|")})\\b`, "gi");
  const matched = new Set<string>();
  const explained = original.replace(pattern, (token) => {
    const hit = unique.find((term) => term.word === token.toLowerCase());
    if (!hit) return token;
    matched.add(hit.word);
    return hit.plain;
  });

  const covered = new Set<string>();
  for (const word of matched) {
    for (const part of word.split(/[^a-z0-9]+/)) {
      if (part) covered.add(part);
    }
  }

  return {
    explained,
    matched: [...matched],
    untouched: leftoverWords(original, covered),
  };
}

function leftoverWords(original: string, covered: Set<string>) {
  const found: string[] = [];
  const seen = new Set<string>();
  const tokens = original.match(/[A-Za-z][A-Za-z'-]{4,}/g) ?? [];
  for (const token of tokens) {
    const key = token.toLowerCase().replace(/'/g, "");
    if (key.length < 5 || STOP.has(key) || covered.has(key) || seen.has(key)) continue;
    seen.add(key);
    found.push(token);
    if (found.length >= 24) break;
  }
  return found;
}
