/** Number systems and number theory: bases, Roman numerals, gcd/lcm, primes. */
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';
import { CalcError } from '../../kit/types';
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { bigText, factorize, primesBelow, sup } from './util';

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

/** Parse an integer written in `base` (2–36) as a BigInt. Accepts 0x/0b/0o prefixes, spaces and underscores. */
export function parseBase(text: string, base: number): bigint {
  let s = text.trim().toLowerCase().replace(/[\s_']/g, '').replace(/^[−–]/, '-');
  let negative = false;
  if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  } else if (s.startsWith('+')) s = s.slice(1);
  const prefix = /^0([xbo])/.exec(s);
  if (prefix) {
    const prefixBase = { x: 16, b: 2, o: 8 }[prefix[1] as 'x' | 'b' | 'o'];
    if (prefixBase === base || base === 10) {
      base = prefixBase;
      s = s.slice(2);
    }
  }
  if (!s) throw new CalcError(L('Anna luku.', 'Enter a number.'));
  let value = 0n;
  const b = BigInt(base);
  for (const c of s) {
    const d = DIGITS.indexOf(c);
    if (d < 0 || d >= base) throw new CalcError(L(`Merkki ”${c}” ei ole kelvollinen numero kantaluvussa ${base}.`, `“${c}” is not a valid digit in base ${base}.`));
    value = value * b + BigInt(d);
  }
  return negative ? -value : value;
}

/** `value` in `base`, upper-case letters, digits grouped by `group` from the right. */
export function toBase(value: bigint, base: number, group = 0): string {
  const negative = value < 0n;
  let s = (negative ? -value : value).toString(base).toUpperCase();
  if (group) s = s.replace(new RegExp(`\\B(?=([0-9A-Z]{${group}})+(?![0-9A-Z]))`, 'g'), ' ');
  return negative ? `−${s}` : s;
}

const BASES = [
  { value: '10', label: L('10 (desimaali)', '10 (decimal)') },
  { value: '16', label: L('16 (heksadesimaali)', '16 (hexadecimal)') },
  { value: '2', label: L('2 (binääri)', '2 (binary)') },
  { value: '8', label: L('8 (oktaali)', '8 (octal)') },
  { value: 'other', label: L('muu (2–36)', 'other (2–36)') },
];

const baseConverter: CalcEntry = {
  kind: 'calc',
  id: 'kantaluvut',
  title: L('Lukujärjestelmämuunnin', 'Number base converter'),
  summary: L('Binääri, oktaali, desimaali, heksadesimaali ja muut kantaluvut 2–36', 'Binary, octal, decimal, hexadecimal and other bases 2–36'),
  keywords: ['lukujärjestelmä', 'kantaluku', 'binääri', 'heksadesimaali', 'heksa', 'oktaali', 'desimaali', 'bitti', 'tavu', 'kahden komplementti', 'base', 'radix', 'binary', 'hex', 'hexadecimal', 'octal', 'decimal', 'bits', 'two’s complement', 'muunnin', 'converter'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  inputs: [
    { id: 'value', label: L('Luku', 'Number'), type: 'text', default: '2024', wide: true, help: L('Kokonaisluku; etuliitteet 0x, 0b ja 0o tunnistetaan.', 'An integer; the prefixes 0x, 0b and 0o are recognized.') },
    { id: 'from', label: L('Kantaluku', 'Base'), type: 'select', choices: BASES },
    { id: 'fromOther', label: L('Kantaluku (muu)', 'Base (other)'), type: 'number', default: 3, min: 2, max: 36, integer: true, visible: (v) => v.from === 'other' },
    { id: 'to', label: L('Lisäksi kantaluvussa', 'Also in base'), type: 'number', default: 36, min: 2, max: 36, integer: true, group: L('Muu kantaluku', 'Other base') },
  ],
  compute(v) {
    const base = v.from === 'other' ? v.fromOther : Number(v.from);
    const x = parseBase(v.value, base);
    const abs = x < 0n ? -x : x;
    const bits = abs === 0n ? 1 : abs.toString(2).length;
    const outputs: Output[] = [
      { label: L('Desimaali (10)', 'Decimal (10)'), value: bigText(x, 40), primary: true },
      { label: L('Heksadesimaali (16)', 'Hexadecimal (16)'), value: toBase(x, 16, 4), primary: true },
      { label: L('Binääri (2)', 'Binary (2)'), value: toBase(x, 2, 4), primary: true },
      { label: L('Oktaali (8)', 'Octal (8)'), value: toBase(x, 8) },
      { label: L(`Kantaluku ${v.to}`, `Base ${v.to}`), value: toBase(x, v.to) },
      { label: L('Bittejä (itseisarvo)', 'Bits (magnitude)'), value: bits },
    ];
    const notes: Text[] = [];
    if (x < 0n) {
      const width = [8, 16, 32, 64, 128].find((w) => -x <= 1n << BigInt(w - 1));
      if (width) {
        const twos = (1n << BigInt(width)) + x;
        outputs.push(
          { label: L(`Kahden komplementti, ${width} bittiä (heksa)`, `Two’s complement, ${width} bits (hex)`), value: toBase(twos, 16, 4).padStart(width / 4, '0') },
          { label: L(`Kahden komplementti, ${width} bittiä (binääri)`, `Two’s complement, ${width} bits (binary)`), value: toBase(twos, 2, 4) },
        );
      }
    }
    return { outputs, notes };
  },
  info: [
    { type: 'formula', formula: '(dₙ…d₁d₀)_b = dₙbⁿ + … + d₁b + d₀', caption: L('Paikkajärjestelmä kantaluvulla b', 'Positional notation in base b') },
    {
      type: 'table',
      head: ['10', '16', '2', '8'],
      rows: Array.from({ length: 16 }, (_, k) => [String(k), k.toString(16).toUpperCase(), k.toString(2).padStart(4, '0'), k.toString(8)]),
    },
    { type: 'paragraph', text: L('Heksadesimaalinumero vastaa neljää bittiä ja oktaalinumero kolmea, joten muunnos binääriksi tehdään numero kerrallaan. n bitillä voidaan esittää etumerkittöminä 0 … 2ⁿ − 1 ja kahden komplementtina −2ⁿ⁻¹ … 2ⁿ⁻¹ − 1.', 'A hex digit is four bits and an octal digit three, so conversion to binary goes digit by digit. n bits represent 0 … 2ⁿ − 1 unsigned and −2ⁿ⁻¹ … 2ⁿ⁻¹ − 1 in two’s complement.') },
  ],
  related: ['roomalaiset-numerot', 'syt-ja-pyj'],
};

const ROMAN: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

export function toRoman(n: number): string {
  let s = '';
  for (const [value, symbol] of ROMAN) {
    while (n >= value) {
      s += symbol;
      n -= value;
    }
  }
  return s;
}

export function fromRoman(text: string): number {
  const s = text.trim().toUpperCase();
  if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s) || !s)
    throw new CalcError(L(`”${text}” ei ole kelvollinen roomalainen numero (1–3999, vakiomuoto).`, `“${text}” is not a valid Roman numeral (1–3999, standard form).`));
  let n = 0;
  let rest = s;
  for (const [value, symbol] of ROMAN) {
    while (rest.startsWith(symbol)) {
      n += value;
      rest = rest.slice(symbol.length);
    }
  }
  return n;
}

const roman: CalcEntry = {
  kind: 'calc',
  id: 'roomalaiset-numerot',
  title: L('Roomalaiset numerot', 'Roman numerals'),
  summary: L('Muunnos roomalaisten ja arabialaisten numeroiden välillä', 'Conversion between Roman and Arabic numerals'),
  keywords: ['roomalaiset numerot', 'roomalainen', 'roman numerals', 'MCMXC', 'vuosiluku', 'year'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  inputs: [{ id: 'value', label: L('Luku tai roomalainen numero', 'Number or Roman numeral'), type: 'text', default: '1987', help: L('Esim. 1987 tai MCMLXXXVII', 'E.g. 1987 or MCMLXXXVII') }],
  compute({ value }) {
    const s = String(value).trim();
    if (/^\d+$/.test(s)) {
      const n = Number(s);
      if (n < 1 || n > 3999) throw new CalcError(L('Vakiomuotoisilla roomalaisilla numeroilla voi esittää luvut 1–3999.', 'Standard Roman numerals cover 1–3999.'));
      return { outputs: [{ label: L('Roomalaisin numeroin', 'In Roman numerals'), value: toRoman(n), primary: true }] };
    }
    return { outputs: [{ label: L('Arabialaisin numeroin', 'In Arabic numerals'), value: fromRoman(s), primary: true }] };
  },
  info: [
    { type: 'formula', formula: 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000', caption: L('Perusmerkkien arvot', 'Values of the basic symbols') },
    { type: 'table', head: ['I', 'V', 'X', 'L', 'C', 'D', 'M'], rows: [[1, 5, 10, 50, 100, 500, 1000]] },
    { type: 'paragraph', text: L('Pienempi merkki suuremman edellä vähennetään: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. Samaa merkkiä toistetaan enintään kolme kertaa.', 'A smaller symbol before a larger one is subtracted: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. A symbol repeats at most three times.') },
  ],
  related: ['kantaluvut'],
};

function bigGcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
}

const FACTOR_LIMIT = 1e13;

function factorText(n: number): string {
  if (n === 1) return '1';
  return factorize(n)
    .map(([p, k]) => (k > 1 ? `${p}${sup(k)}` : String(p)))
    .join(' · ');
}

const gcdLcm: CalcEntry = {
  kind: 'calc',
  id: 'syt-ja-pyj',
  title: L('SYT, PYJ ja alkutekijät', 'GCD, LCM and prime factors'),
  summary: L('Suurin yhteinen tekijä, pienin yhteinen jaettava ja alkutekijähajotelma', 'Greatest common divisor, least common multiple and prime factorization'),
  keywords: ['syt', 'pyj', 'suurin yhteinen tekijä', 'pienin yhteinen jaettava', 'alkutekijä', 'alkuluku', 'tekijät', 'jakajat', 'gcd', 'lcm', 'hcf', 'prime factorization', 'prime', 'divisors', 'Eukleides', 'Euclid'],
  inputs: [{ id: 'list', label: L('Kokonaisluvut', 'Integers'), type: 'text', default: '84 120 360', wide: true, help: L('Positiiviset kokonaisluvut välilyönnein erotettuina', 'Positive integers separated by spaces') }],
  compute({ list }) {
    const items = String(list).split(/[\s;,]+/).filter(Boolean);
    if (!items.length) throw new CalcError(L('Anna vähintään yksi luku.', 'Enter at least one number.'));
    const nums = items.map((item) => {
      if (!/^\d+$/.test(item) || item === '0'.repeat(item.length)) throw new CalcError(L(`”${item}” ei ole positiivinen kokonaisluku.`, `“${item}” is not a positive integer.`));
      return BigInt(item);
    });
    const gcd = nums.reduce((a, b) => bigGcd(a, b));
    const lcm = nums.reduce((a, b) => (a / bigGcd(a, b)) * b);
    const outputs: Output[] = [
      { label: L('SYT (suurin yhteinen tekijä)', 'GCD (greatest common divisor)'), value: bigText(gcd, 40), primary: true },
      { label: L('PYJ (pienin yhteinen jaettava)', 'LCM (least common multiple)'), value: bigText(lcm, 40), primary: true },
    ];
    const notes: Text[] = [];
    for (const n of nums.slice(0, 10)) {
      if (n > BigInt(FACTOR_LIMIT)) {
        notes.push(L(`${n}: liian suuri tekijöihin jaettavaksi (raja 10¹³).`, `${n}: too large to factorize (limit 10¹³).`));
        continue;
      }
      const value = Number(n);
      const factors = factorize(value);
      const isPrime = factors.length === 1 && factors[0][1] === 1;
      const divisorCount = factors.reduce((c, [, k]) => c * (k + 1), 1);
      outputs.push({
        label: String(n),
        value: isPrime ? L('alkuluku', 'prime') : `${factorText(value)}`,
        note: value > 1 ? L(`${divisorCount} tekijää (jakajaa)`, `${divisorCount} divisors`) : undefined,
      });
    }
    if (nums.length === 2 && gcd === 1n) notes.push(L('Luvut ovat keskenään jaottomia (SYT = 1).', 'The numbers are coprime (GCD = 1).'));
    return { outputs, notes };
  },
  info: [
    { type: 'formula', formula: 'syt(a, b) = syt(b, a mod b),   syt(a, 0) = a', caption: L('Eukleideen algoritmi', 'Euclid’s algorithm') },
    { type: 'formula', formula: 'pyj(a, b) = a · b / syt(a, b)', caption: L('Pienin yhteinen jaettava (lcm)', 'Least common multiple (pyj)') },
  ],
  related: ['alkuluvut', 'kantaluvut'],
};

const primes: RefEntry = {
  kind: 'ref',
  id: 'alkuluvut',
  title: L('Alkuluvut ja jaollisuus', 'Primes and divisibility'),
  summary: L('Alkuluvut alle 1000 ja jaollisuussäännöt', 'Primes below 1000 and divisibility rules'),
  keywords: ['alkuluku', 'alkuluvut', 'jaollisuus', 'jaollisuussääntö', 'primes', 'prime numbers', 'divisibility', 'Eratostheneen seula', 'sieve'],
  sources: [L('Bronshtein & Semendjajev: Matematiikan käsikirja (kaavakokoelma)', 'Bronshtein & Semendjajev: Handbook of Mathematics (formula collection)')],
  blocks: [
    {
      type: 'table',
      caption: L('Alkuluvut alle 1000 (168 kpl)', 'Primes below 1000 (168 of them)'),
      rows: (() => {
        const ps = primesBelow(1000);
        const rows: number[][] = [];
        for (let i = 0; i < ps.length; i += 12) rows.push(ps.slice(i, i + 12));
        return rows;
      })(),
    },
    { type: 'heading', text: L('Jaollisuussääntöjä', 'Divisibility rules') },
    {
      type: 'table',
      head: [L('Jakaja', 'Divisor'), L('Luku on jaollinen, kun…', 'The number is divisible when…')],
      rows: [
        [2, L('viimeinen numero on parillinen', 'the last digit is even')],
        [3, L('numeroiden summa on jaollinen 3:lla', 'the digit sum is divisible by 3')],
        [4, L('kahden viimeisen numeron muodostama luku on jaollinen 4:llä', 'the last two digits form a number divisible by 4')],
        [5, L('viimeinen numero on 0 tai 5', 'the last digit is 0 or 5')],
        [6, L('luku on jaollinen 2:lla ja 3:lla', 'it is divisible by 2 and 3')],
        [8, L('kolmen viimeisen numeron muodostama luku on jaollinen 8:lla', 'the last three digits form a number divisible by 8')],
        [9, L('numeroiden summa on jaollinen 9:llä', 'the digit sum is divisible by 9')],
        [10, L('viimeinen numero on 0', 'the last digit is 0')],
        [11, L('numeroiden vuorotteleva summa (+ − + …) on jaollinen 11:llä', 'the alternating digit sum (+ − + …) is divisible by 11')],
      ],
    },
    { type: 'paragraph', text: L('Aritmetiikan peruslause: jokainen kokonaisluku n > 1 voidaan esittää alkulukujen tulona yksikäsitteisesti tekijöiden järjestystä vaille. Luvun n alkulukutestaukseen riittää kokeilla jakajia √n:ään asti.', 'Fundamental theorem of arithmetic: every integer n > 1 is a product of primes, uniquely up to order. To test whether n is prime it is enough to try divisors up to √n.') },
  ],
  related: ['syt-ja-pyj'],
};

export const lukujarjestelmat: Section = {
  id: 'lukujarjestelmat',
  title: L('Lukujärjestelmät ja lukuteoria', 'Number systems and number theory'),
  entries: [baseConverter, roman, gcdLcm, primes],
};
