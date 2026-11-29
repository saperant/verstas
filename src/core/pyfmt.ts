/**
 * Float formatting that matches Python exactly (`f"{x:.1f}"`, `f"{x:g}"`).
 *
 * JavaScript's `toFixed` rounds exact ties away from zero, Python rounds them
 * to even, so the double is first converted to its exact decimal value.
 */

/** Exact decimal value of a finite double as `digits × 10^exp`. */
function exactDecimal(x: number): { negative: boolean; digits: bigint; exp: number } {
  const buffer = new DataView(new ArrayBuffer(8));
  buffer.setFloat64(0, x);
  const hi = buffer.getUint32(0);
  const lo = buffer.getUint32(4);
  const negative = hi >>> 31 === 1;
  const biased = (hi >>> 20) & 0x7ff;
  let mantissa = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
  let exp2: number;
  if (biased === 0) {
    exp2 = -1074;
  } else {
    mantissa |= 1n << 52n;
    exp2 = biased - 1075;
  }
  if (mantissa === 0n) return { negative, digits: 0n, exp: 0 };
  if (exp2 >= 0) return { negative, digits: mantissa << BigInt(exp2), exp: 0 };
  // mantissa / 2^k == mantissa * 5^k / 10^k
  const k = -exp2;
  return { negative, digits: mantissa * 5n ** BigInt(k), exp: -k };
}

/** Round `digits × 10^exp` to an integer multiple of `10^target`, half to even. */
function roundTo(digits: bigint, exp: number, target: number): bigint {
  if (exp >= target) return digits * 10n ** BigInt(exp - target);
  const divisor = 10n ** BigInt(target - exp);
  let quotient = digits / divisor;
  const remainder = digits % divisor;
  const twice = remainder * 2n;
  if (twice > divisor || (twice === divisor && quotient % 2n === 1n)) quotient += 1n;
  return quotient;
}

function placeDecimal(value: bigint, decimals: number): string {
  let text = value.toString();
  if (decimals <= 0) return text;
  text = text.padStart(decimals + 1, '0');
  return `${text.slice(0, -decimals)}.${text.slice(-decimals)}`;
}

/** `f"{x:.{decimals}f}"` */
export function pyFixed(x: number, decimals: number): string {
  if (!Number.isFinite(x)) return x > 0 ? 'inf' : x < 0 ? '-inf' : 'nan';
  const { negative, digits, exp } = exactDecimal(x);
  const rounded = roundTo(digits, exp, -decimals);
  return (negative ? '-' : '') + placeDecimal(rounded, decimals);
}

/** `f"{x:g}"` (6 significant digits, trailing zeros removed). */
export function pyG(x: number, precision = 6): string {
  if (!Number.isFinite(x)) return x > 0 ? 'inf' : x < 0 ? '-inf' : 'nan';
  if (x === 0) return Object.is(x, -0) ? '-0' : '0';
  const { negative, digits, exp } = exactDecimal(x);
  const length = digits.toString().length;
  let exponent = length - 1 + exp; // decimal exponent of the leading digit
  let rounded = roundTo(digits, exp, exponent - precision + 1);
  if (rounded.toString().length > precision) {
    exponent += 1;
    rounded = roundTo(digits, exp, exponent - precision + 1);
  }
  const sign = negative ? '-' : '';
  if (exponent < -4 || exponent >= precision) {
    let mantissa = placeDecimal(rounded, precision - 1);
    if (mantissa.includes('.')) mantissa = mantissa.replace(/\.?0+$/, '');
    const e = Math.abs(exponent).toString().padStart(2, '0');
    return `${sign}${mantissa}e${exponent < 0 ? '-' : '+'}${e}`;
  }
  let text = placeDecimal(rounded, precision - 1 - exponent);
  if (text.includes('.')) text = text.replace(/\.?0+$/, '');
  return sign + text;
}
