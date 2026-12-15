/** Explain why the compared items are not like-for-like. Pure helper (also unit-tested). */
export function comparisonDifferences(items) {
  const groups = new Set(items.map((p) => p.comparisonGroup || `__${p.id}`));
  const sizes = new Set(items.map((p) => (p.size || '').trim().toLowerCase()));
  const diffs = [];
  if (items.length > 1 && groups.size > 1) diffs.push('types');
  if (items.length > 1 && sizes.size > 1) diffs.push('sizes');
  return diffs;
}
