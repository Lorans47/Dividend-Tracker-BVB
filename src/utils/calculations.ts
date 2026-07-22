export const formatRON = (n: number): string =>
  `${n.toLocaleString('ro-RO', { maximumFractionDigits: 2, minimumFractionDigits: 2 })} RON`;

/**
 * Compact currency formatter for tight layouts (e.g. donut chart center).
 * Keeps the full format for values under 1,000,000 RON and abbreviates above:
 *   999.999,99 RON  -> "999.999,99 RON"   (full)
 *   1.234.567    -> "1,2M RON"
 *   100.000.000  -> "100M RON"
 *   340.000.000  -> "340M RON"
 *   2.500.000.000 -> "2,5B RON"
 *   340.000.000.000 -> "340B RON"
 * Rule: 1 decimal when value in unit < 100, otherwise 0 decimals; uses
 * comma as decimal separator to match Romanian locale.
 */
export const formatRONCompact = (n: number): string => {
  if (!isFinite(n)) return '0 RON';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs < 1_000_000) return formatRON(n);

  const units: Array<[number, string]> = [
    [1_000_000_000, 'B'],
    [1_000_000, 'M'],
  ];
  for (const [divisor, suffix] of units) {
    if (abs >= divisor) {
      const v = abs / divisor;
      // Truncate (don't round) so 999.999M never becomes "1000M"; 1 decimal below 100.
      const s =
        v >= 100
          ? Math.floor(v).toString()
          : (Math.trunc(v * 10) / 10).toFixed(1).replace('.', ',');
      return `${sign}${s}${suffix} RON`;
    }
  }
  return formatRON(n);
};

/**
 * Display a dividend-per-share value with EXACTLY 4 decimals.
 * Truncates (never rounds) so the stored value is preserved up to the 4th decimal,
 * then pads with trailing zeros so every value has the same width:
 *   0.8     -> "0.8000"
 *   1.284   -> "1.2840"
 *   0.04664 -> "0.0466"  (truncated, not rounded)
 */
export const formatDividend = (n: number): string => {
  if (!isFinite(n)) return '0.0000';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const truncated = Math.trunc(abs * 10000) / 10000;
  return sign + truncated.toFixed(4);
};
