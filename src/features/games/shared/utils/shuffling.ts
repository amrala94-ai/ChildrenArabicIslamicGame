/** Fisher-Yates shuffle — returns a new array */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Pick N random items from an array */
export function pickRandom<T>(array: T[], count: number): T[] {
  return shuffle(array).slice(0, count);
}

/** Ensure the correct answer is in the options, shuffle everything else */
export function buildChoices<T>(
  correct: T,
  distractors: T[],
  totalChoices: number
): T[] {
  const others = shuffle(distractors.filter((d) => d !== correct)).slice(
    0,
    totalChoices - 1
  );
  return shuffle([correct, ...others]);
}
