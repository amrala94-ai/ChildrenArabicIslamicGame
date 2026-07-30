/**
 * Arabic text utilities for pronunciation and speech recognition.
 */

/** Normalize Arabic text for comparison — strip diacritics, unify variants */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[ًٌٍَُِّْ]/g, '')       // Remove diacritics (fatha, kasra, damma, sukun, shadda, tanween)
    .replace(/[أإآ]/g, 'ا')            // Normalize alef variants to bare alef
    .replace(/[ى]/g, 'ي')              // Normalize alef maqsura to ya
    .replace(/ة/g, 'ه')                // Normalize ta marbuta to ha
    .replace(/\s+/g, ' ')              // Collapse whitespace
    .trim();
}

/** Count how many characters from `expected` appear in `actual` (any order) */
export function characterOverlap(expected: string, actual: string): number {
  const exp = new Set(normalizeArabic(expected).split(''));
  const act = normalizeArabic(actual).split('');
  let count = 0;
  for (const ch of act) {
    if (exp.has(ch)) { count++; exp.delete(ch); }
  }
  return count;
}

/** Levenshtein distance between two strings */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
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

/**
 * Check if recognized speech matches the expected Arabic word.
 * Uses multiple strategies for lenient matching suitable for children's voices.
 */
export function isSpeechMatch(expected: string, recognized: string): boolean {
  const expNorm = normalizeArabic(expected);
  const recNorm = normalizeArabic(recognized);

  // Strategy 1: Direct inclusion (either direction)
  if (recNorm.includes(expNorm) || expNorm.includes(recNorm)) return true;

  // Strategy 2: Character overlap >= 70%
  const expChars = expNorm.replace(/\s/g, '').length;
  const overlap = characterOverlap(expNorm, recNorm);
  if (expChars > 0 && overlap / expChars >= 0.7) return true;

  // Strategy 3: Levenshtein distance is small relative to word length
  const dist = levenshteinDistance(expNorm, recNorm);
  if (expChars > 0 && dist <= Math.ceil(expChars * 0.4)) return true;

  // Strategy 4: Word-by-word matching (for phrases)
  const expWords = expNorm.split(' ');
  const recWords = recNorm.split(' ');
  for (const ew of expWords) {
    if (ew.length < 2) continue;
    for (const rw of recWords) {
      if (rw.includes(ew) || ew.includes(rw)) return true;
      const wDist = levenshteinDistance(ew, rw);
      if (wDist <= Math.ceil(ew.length * 0.3)) return true;
    }
  }

  return false;
}
