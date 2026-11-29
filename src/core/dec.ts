/**
 * A minimal exact decimal number for prices, behaving like Python's `Decimal`
 * for the operations woodcalc needs (parse, multiply, divide by a power of
 * ten, add, compare, quantize and `str()`).
 *
 * The value is `n × 10^-scale`.
 */
export class Dec {
  constructor(
    readonly n: bigint,
    readonly scale: number,
  ) {}

  static parse(text: string): Dec {
    const match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(text.trim());
    if (!match || (match[2] === '' && !match[3])) throw new RangeError(`invalid decimal: ${text}`);
    const fraction = match[3] ?? '';
    const n = BigInt((match[2] || '0') + fraction);
    return new Dec(match[1] === '-' ? -n : n, fraction.length);
  }

  static of(value: number | bigint): Dec {
    return new Dec(BigInt(value), 0);
  }

  private aligned(other: Dec): [bigint, bigint, number] {
    const scale = Math.max(this.scale, other.scale);
    return [this.n * 10n ** BigInt(scale - this.scale), other.n * 10n ** BigInt(scale - other.scale), scale];
  }

  add(other: Dec): Dec {
    const [a, b, scale] = this.aligned(other);
    return new Dec(a + b, scale);
  }

  mul(other: Dec): Dec {
    return new Dec(this.n * other.n, this.scale + other.scale);
  }

  mulInt(value: number): Dec {
    return new Dec(this.n * BigInt(value), this.scale);
  }

  /**
   * Exact division by `10^power`, with the exponent Python's Decimal gives:
   * the dividend's own exponent when the result fits it, more digits otherwise.
   */
  divPow10(power: number): Dec {
    let n = this.n;
    let scale = this.scale + power;
    while (scale > this.scale && n % 10n === 0n) {
      n /= 10n;
      scale -= 1;
    }
    return new Dec(n, scale);
  }

  cmp(other: Dec): number {
    const [a, b] = this.aligned(other);
    return a < b ? -1 : a > b ? 1 : 0;
  }

  sign(): number {
    return this.n > 0n ? 1 : this.n < 0n ? -1 : 0;
  }

  /** `int(self * multiplier)` (truncated toward zero). */
  truncMul(multiplier: number): number {
    return Number((this.n * BigInt(multiplier)) / 10n ** BigInt(this.scale));
  }

  /** Round to `places` decimals, half up (away from zero) or half even. */
  quantize(places: number, rounding: 'half-up' | 'half-even' = 'half-even'): Dec {
    if (places >= this.scale) return new Dec(this.n * 10n ** BigInt(places - this.scale), places);
    const divisor = 10n ** BigInt(this.scale - places);
    const negative = this.n < 0n;
    const abs = negative ? -this.n : this.n;
    let quotient = abs / divisor;
    const twice = (abs % divisor) * 2n;
    if (twice > divisor || (twice === divisor && (rounding === 'half-up' || quotient % 2n === 1n))) quotient += 1n;
    return new Dec(negative ? -quotient : quotient, places);
  }

  /** Python's `str(Decimal)` for the values woodcalc produces. */
  toString(): string {
    const negative = this.n < 0n;
    const digits = (negative ? -this.n : this.n).toString();
    const sign = negative ? '-' : '';
    if (this.scale <= 0) return sign + digits + '0'.repeat(-this.scale);
    const adjusted = digits.length - 1 - this.scale;
    if (adjusted < -6) {
      const mantissa = digits.length > 1 ? `${digits[0]}.${digits.slice(1)}` : digits;
      return `${sign}${mantissa}E${adjusted}`;
    }
    const padded = digits.padStart(this.scale + 1, '0');
    return `${sign}${padded.slice(0, -this.scale)}.${padded.slice(-this.scale)}`;
  }

  static min(a: Dec, b: Dec): Dec {
    return b.cmp(a) < 0 ? b : a;
  }
}
