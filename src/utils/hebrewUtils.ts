// Unicode ranges for Hebrew nikud (vowel points), dagesh, and marks
const NIKUD_AND_MARKS = /[\u05B0-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u05BC]/g;

/**
 * Strip all nikud (vowel points) and dagesh from Hebrew text, keeping only consonants
 */
export function stripNikud(text: string): string {
  return text.replace(NIKUD_AND_MARKS, '');
}

// Filler words/sounds to strip from transcripts
const FILLER_WORDS = [
  // Hebrew fillers
  'אממ', 'אמ', 'אה', 'אהה', 'אההה', 'אם', 'ממ', 'ממם',
  'אוקיי', 'אוקי', 'נו', 'אז', 'כאילו', 'יאללה',
  // English fillers that might leak through
  'um', 'uh', 'uhh', 'ummm', 'hmm', 'hm', 'er', 'ah', 'like', 'so',
];

/**
 * Normalize Hebrew text for comparison:
 * - strip nikud
 * - keep only Hebrew letters
 * - remove filler words
 * - collapse whitespace
 */
export function normalizeForComparison(text: string): string {
  let normalized = stripNikud(text)
    .replace(/[^\u05D0-\u05EA\s\w]/g, '') // keep Hebrew letters, Latin letters, spaces
    .replace(/\s+/g, ' ')
    .trim();

  // Remove filler words
  const words = normalized.split(/\s+/).filter(w => {
    const lower = w.toLowerCase();
    return !FILLER_WORDS.includes(lower) && !FILLER_WORDS.includes(w);
  });

  // Return only Hebrew characters and spaces
  return words.join(' ').replace(/[^\u05D0-\u05EA\s]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Compare recognized transcript against expected words.
 * Uses multiple strategies since speech-to-text for Hebrew is imprecise:
 * 1. Exact match against transcript words
 * 2. Substring search in the full transcript
 * 3. Fuzzy match with Levenshtein distance
 */
export function compareWords(
  expectedWords: { word: string; translation: string }[],
  transcript: string
): { expected: string; expectedPlain: string; matched: boolean; translation: string }[] {
  const transcriptNorm = normalizeForComparison(transcript);
  const transcriptWords = transcriptNorm.split(/\s+/).filter(Boolean);
  // Join all transcript words into one string for substring matching
  const transcriptJoined = transcriptNorm.replace(/\s/g, '');

  return expectedWords.map((ew) => {
    const plain = normalizeForComparison(ew.word);
    if (!plain) {
      return { expected: ew.word, expectedPlain: plain, matched: true, translation: ew.translation };
    }

    // Strategy 1: Exact word match
    if (transcriptWords.some(tw => tw === plain)) {
      return { expected: ew.word, expectedPlain: plain, matched: true, translation: ew.translation };
    }

    // Strategy 2: Substring in full transcript (only for longer words to avoid false positives)
    if (plain.length >= 3 && transcriptJoined.includes(plain)) {
      return { expected: ew.word, expectedPlain: plain, matched: true, translation: ew.translation };
    }

    // Strategy 3: Fuzzy match - only allow 1 edit for short words, stricter for all
    const threshold = plain.length <= 3 ? 1 : Math.floor(plain.length * 0.25);
    if (transcriptWords.some(tw => levenshteinDistance(tw, plain) <= threshold)) {
      return { expected: ew.word, expectedPlain: plain, matched: true, translation: ew.translation };
    }

    return { expected: ew.word, expectedPlain: plain, matched: false, translation: ew.translation };
  });
}

/**
 * Simple Levenshtein distance for fuzzy matching
 */
function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}
