/**
 * The 0-based indexes of the lines in `next` that are not in `base`, from a
 * longest common subsequence of whole lines. A code block uses it to mark what
 * a snippet adds to one shown before it.
 */
export function addedLines(base: string, next: string): Set<number> {
  const a = base.split("\n");
  const b = next.split("\n");
  // lcs[i][j] is the common length of a[i..] and b[j..].
  const lcs = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const row = lcs[i] as number[];
      row[j] =
        a[i] === b[j]
          ? (lcs[i + 1]?.[j + 1] ?? 0) + 1
          : Math.max(lcs[i + 1]?.[j] ?? 0, row[j + 1] ?? 0);
    }
  }
  const added = new Set<number>();
  let i = 0;
  let j = 0;
  while (j < b.length) {
    if (i < a.length && a[i] === b[j]) {
      i++;
      j++;
    } else if (i < a.length && (lcs[i + 1]?.[j] ?? 0) >= (lcs[i]?.[j + 1] ?? 0)) {
      i++;
    } else {
      added.add(j);
      j++;
    }
  }
  return added;
}
