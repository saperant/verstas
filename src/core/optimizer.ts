/**
 * One-dimensional cutting stock optimizer (port of woodcalc/optimizer.py).
 *
 * Minimizes the total length of stock bought (= waste), with fewer boards as
 * the tie breaker; with prices the total price comes first. An exact search
 * over maximal cutting patterns with memoization is used when it fits in the
 * step budget, otherwise a greedy heuristic that finishes the tail exactly.
 *
 * The saw kerf is modelled by adding it to every piece and to the stock
 * length, so a board cut into n pieces uses sum(pieces) + (n - 1) × kerf.
 */
import { Dec } from './dec';
import { _, format } from './i18n';

export const DEFAULT_MAX_STEPS = 2_000_000;
const TAIL_MAX_STATES = 2_000;
const TAIL_MAX_STEPS = 200_000;
const EXACT_MAX_PIECES = 300;
const PRICE_SCALE = 10_000;

export class OptimizationError extends Error {}

export interface Board {
  stock: number;
  cuts: number[];
  kerf: number;
  trim: number;
  price: Dec | null;
  labels: string[];
}

export function boardUsed(board: Board): number {
  if (!board.cuts.length) return 0;
  return board.cuts.reduce((a, b) => a + b, 0) + board.kerf * (board.cuts.length - 1);
}

/** Length left at the end of the board (end trim not included). */
export function boardOffcut(board: Board): number {
  return board.stock - 2 * board.trim - boardUsed(board);
}

export function boardLabel(board: Board, index: number): string {
  return index < board.labels.length ? board.labels[index] : '';
}

function boardKey(board: Board): string {
  return JSON.stringify([board.stock, board.cuts, board.kerf, board.trim, board.price?.toString() ?? null, board.labels]);
}

export class CutPlan {
  constructor(
    readonly boards: Board[],
    readonly kerf: number,
    readonly optimal: boolean,
    readonly trim: number = 0,
  ) {}

  get priced(): boolean {
    return this.boards.length > 0 && this.boards.every((board) => board.price !== null);
  }

  get totalCost(): Dec | null {
    if (!this.priced) return null;
    return this.boards.reduce((sum, board) => sum.add(board.price as Dec), Dec.of(0));
  }

  get totalStock(): number {
    return this.boards.reduce((sum, board) => sum + board.stock, 0);
  }

  get totalPieces(): number {
    return this.boards.reduce((sum, board) => sum + board.cuts.reduce((a, b) => a + b, 0), 0);
  }

  get pieceCount(): number {
    return this.boards.reduce((sum, board) => sum + board.cuts.length, 0);
  }

  /** Stock not ending up in pieces: offcuts, end trim and saw kerf. */
  get waste(): number {
    return this.totalStock - this.totalPieces;
  }

  get wasteRatio(): number {
    return this.totalStock ? this.waste / this.totalStock : 0;
  }

  /** Boards needed per stock length, shortest first. */
  stockCounts(): [number, number][] {
    const counts = new Map<number, number>();
    for (const board of this.boards) counts.set(board.stock, (counts.get(board.stock) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => a[0] - b[0]);
  }

  /** Identical boards grouped as `[count, board]`, in plan order. */
  groupedBoards(): [number, Board][] {
    const groups = new Map<string, [number, Board]>();
    for (const board of this.boards) {
      const key = boardKey(board);
      const group = groups.get(key);
      if (group) group[0] += 1;
      else groups.set(key, [1, board]);
    }
    return [...groups.values()];
  }

  withBoards(boards: Board[]): CutPlan {
    return new CutPlan(boards, this.kerf, this.optimal, this.trim);
  }
}

class BudgetExceeded extends Error {}

type Cost = [number, number, number];
type RawBoard = [number, number[]];

function lessCost(a: Cost, b: Cost): boolean {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
}

class ExactSolver {
  private stepsLeft: number;
  private memo = new Map<string, [Cost, number, number[]]>();
  private dominatingCap: number[];

  constructor(
    private weights: number[], // piece length + kerf, longest first
    private caps: number[], // usable stock length + kerf, shortest first
    private prices: number[], // scaled integer price per stock (0 without prices)
    maxSteps: number,
  ) {
    this.stepsLeft = maxSteps;
    // A pattern that fits a shorter board that costs no more is never needed on this one.
    this.dominatingCap = caps.map((_cap, i) => {
      let best = 0;
      for (let j = 0; j < i; j++) if (prices[j] <= prices[i]) best = Math.max(best, caps[j]);
      return best;
    });
  }

  solve(demand: number[]): RawBoard[] {
    this.best(demand);
    const boards: RawBoard[] = [];
    while (demand.some((d) => d)) {
      const [, stockIndex, pattern] = this.memo.get(demand.join(','))!;
      boards.push([stockIndex, pattern]);
      demand = demand.map((d, i) => d - pattern[i]);
    }
    return boards;
  }

  private best(demand: number[]): Cost {
    if (!demand.some((d) => d)) return [0, 0, 0];
    const key = demand.join(',');
    const cached = this.memo.get(key);
    if (cached) return cached[0];
    let best: [Cost, number, number[]] | null = null;
    for (let stockIndex = 0; stockIndex < this.caps.length; stockIndex++) {
      for (const pattern of this.patterns(demand, stockIndex)) {
        const rest = demand.map((d, i) => d - pattern[i]);
        const [price, length, boards] = this.best(rest);
        const cost: Cost = [price + this.prices[stockIndex], length + this.caps[stockIndex], boards + 1];
        if (best === null || lessCost(cost, best[0])) best = [cost, stockIndex, pattern];
      }
    }
    if (best === null) throw new Error('every piece fits on some stock');
    this.memo.set(key, best);
    return best[0];
  }

  private patterns(demand: number[], stockIndex: number): number[][] {
    const first = demand.findIndex((d) => d);
    const n = demand.length;
    const weights = this.weights;
    const cap = this.caps[stockIndex];
    const smallerCap = this.dominatingCap[stockIndex];
    const counts = new Array<number>(n).fill(0);
    const found: number[][] = [];

    const fill = (i: number, room: number): void => {
      if (--this.stepsLeft < 0) throw new BudgetExceeded();
      if (i === n) {
        if (cap - room <= smallerCap) return; // fits a shorter board that is no more expensive
        for (let j = first; j < n; j++) {
          if (counts[j] < demand[j] && weights[j] <= room) return; // not maximal
        }
        found.push(counts.slice());
        return;
      }
      const low = i === first ? 1 : 0;
      const high = Math.min(demand[i], Math.floor(room / weights[i]));
      for (let k = high; k >= low; k--) {
        counts[i] = k;
        fill(i + 1, room - k * weights[i]);
      }
      counts[i] = 0;
    };

    fill(first, cap);
    return found;
  }
}

/** Bounded knapsack: the pieces that fill `cap` as fully as possible. */
function bestFill(weights: number[], demand: number[], cap: number): [number, number[]] {
  const items: [number, number, number][] = []; // piece type, count, total weight (powers of two)
  weights.forEach((weight, i) => {
    let count = demand[i];
    let chunk = 1;
    while (count > 0) {
      const take = Math.min(chunk, count);
      items.push([i, take, weight * take]);
      count -= take;
      chunk *= 2;
    }
  });
  const reach = new Map<number, [number, number] | null>([[0, null]]);
  items.forEach(([, , weight], itemIndex) => {
    for (const total of [...reach.keys()]) {
      const next = total + weight;
      if (next <= cap && !reach.has(next)) reach.set(next, [total, itemIndex]);
    }
  });
  let best = 0;
  for (const total of reach.keys()) if (total > best) best = total;
  const counts = new Array<number>(weights.length).fill(0);
  let total = best;
  let step = reach.get(total);
  while (step) {
    const [previous, itemIndex] = step;
    const [pieceType, take] = items[itemIndex];
    counts[pieceType] += take;
    total = previous;
    step = reach.get(total);
  }
  return [best, counts];
}

function greedy(weights: number[], caps: number[], prices: number[], startDemand: number[]): RawBoard[] {
  let demand = startDemand.slice();
  const boards: RawBoard[] = [];
  const priced = prices.some((p) => p);
  while (demand.some((d) => d)) {
    if (demand.reduce((product, d) => product * (d + 1), 1) <= TAIL_MAX_STATES) {
      try {
        return boards.concat(new ExactSolver(weights, caps, prices, TAIL_MAX_STEPS).solve(demand));
      } catch (error) {
        if (!(error instanceof BudgetExceeded)) throw error;
      }
    }
    let best: [number, number, number[]] | null = null;
    caps.forEach((cap, i) => {
      const [used, counts] = bestFill(weights, demand, cap);
      if (!counts.some((c) => c)) return;
      const ratio = priced ? used / prices[i] : used / cap; // length cut per money (or per stock)
      if (best === null || ratio > best[0]) best = [ratio, used, counts];
    });
    if (best === null) throw new Error('every piece fits on some stock');
    const [, used, counts] = best as [number, number, number[]];
    let stockIndex = -1;
    caps.forEach((cap, i) => {
      if (used > cap) return;
      if (stockIndex < 0 || prices[i] < prices[stockIndex] || (prices[i] === prices[stockIndex] && cap < caps[stockIndex])) {
        stockIndex = i;
      }
    });
    boards.push([stockIndex, counts]);
    demand = demand.map((d, i) => d - counts[i]);
  }
  return boards;
}

/** Best greedy plan using all stock lengths or any single one that fits every piece. */
function heuristic(weights: number[], caps: number[], prices: number[], demand: number[]): RawBoard[] {
  const candidates: number[][] = [caps.map((_c, i) => i)];
  caps.forEach((cap, i) => {
    if (cap >= weights[0] && caps.length > 1) candidates.push([i]);
  });
  let best: [Cost, RawBoard[]] | null = null;
  for (const allowed of candidates) {
    const subCaps = allowed.map((i) => caps[i]);
    const subPrices = allowed.map((i) => prices[i]);
    const boards: RawBoard[] = greedy(weights, subCaps, subPrices, demand).map(([k, pattern]) => [allowed[k], pattern]);
    const cost: Cost = [
      boards.reduce((s, [i]) => s + prices[i], 0),
      boards.reduce((s, [i]) => s + caps[i], 0),
      boards.length,
    ];
    if (best === null || lessCost(cost, best[0])) best = [cost, boards];
  }
  return best![1];
}

export type PiecesSpec = Iterable<[number, number]>;
/** Stock lengths, or `[length, price]` pairs to minimize cost. */
export type StocksSpec = number[] | [number, Dec | null][];

function normalizePieces(pieces: PiecesSpec): Map<number, number> {
  const merged = new Map<number, number>();
  for (const [length, count] of pieces) {
    if (length <= 0) throw new OptimizationError(format(_('piece length must be positive, got {length}'), { length }));
    if (count < 0) throw new OptimizationError(format(_('piece count must not be negative, got {count}'), { count }));
    merged.set(length, (merged.get(length) ?? 0) + count);
  }
  for (const [length, count] of [...merged]) if (!count) merged.delete(length);
  return merged;
}

function normalizeStocks(stocks: StocksSpec): [number[], Map<number, Dec> | null] {
  const items: [number, Dec | null][] = (stocks as unknown[]).map((item) =>
    Array.isArray(item) ? (item as [number, Dec | null]) : [item as number, null],
  );
  if (!items.length) throw new OptimizationError(_('at least one stock length is required'));
  if (items.some(([length]) => length <= 0)) throw new OptimizationError(_('stock lengths must be positive'));
  const priced = items.map(([, price]) => price !== null);
  if (priced.some((p) => p) && !priced.every((p) => p)) {
    throw new OptimizationError(_('give a price for every stock length or for none of them'));
  }
  const lengths = [...new Set(items.map(([length]) => length))].sort((a, b) => a - b);
  if (!priced.some((p) => p)) return [lengths, null];
  const prices = new Map<number, Dec>();
  for (const [length, price] of items) {
    const value = price as Dec;
    if (value.sign() <= 0) throw new OptimizationError(format(_('price must be positive: {text!r}'), { text: value.toString() }));
    const existing = prices.get(length);
    prices.set(length, existing ? Dec.min(value, existing) : value);
  }
  return [lengths, prices];
}

function compareCuts(a: Board, b: Board): number {
  if (a.stock !== b.stock) return b.stock - a.stock;
  const n = Math.min(a.cuts.length, b.cuts.length);
  for (let i = 0; i < n; i++) if (a.cuts[i] !== b.cuts[i]) return b.cuts[i] - a.cuts[i];
  return a.cuts.length - b.cuts.length;
}

export interface OptimizeOptions {
  kerf?: number;
  maxSteps?: number;
  trim?: number;
}

/** Find the cutting plan that wastes the least stock, or costs the least. All lengths in mm. */
export function optimize(pieces: PiecesSpec, stocks: StocksSpec, options: OptimizeOptions = {}): CutPlan {
  const kerf = options.kerf ?? 0;
  const trim = options.trim ?? 0;
  const maxSteps = options.maxSteps ?? DEFAULT_MAX_STEPS;
  const demandByLength = normalizePieces(pieces);
  let [stockLengths, stockPrices] = normalizeStocks(stocks);
  if (kerf < 0) throw new OptimizationError(_('kerf must not be negative'));
  if (trim < 0) throw new OptimizationError(_('trim must not be negative'));
  const usable = new Map(stockLengths.map((stock) => [stock, stock - 2 * trim]));
  stockLengths = stockLengths.filter((stock) => usable.get(stock)! > 0);
  if (!stockLengths.length) throw new OptimizationError(_('the end trim leaves nothing usable of the stock'));
  const longest = Math.max(...stockLengths.map((stock) => usable.get(stock)!));
  const tooLong = [...demandByLength.keys()].filter((length) => length > longest);
  if (tooLong.length) {
    const message = trim
      ? _('piece of {length} mm is longer than the longest stock after trimming {trim} mm off both ends ({longest} mm)')
      : _('piece of {length} mm is longer than the longest stock ({longest} mm)');
    throw new OptimizationError(format(message, { length: Math.max(...tooLong), trim, longest }));
  }

  const lengths = [...demandByLength.keys()].sort((a, b) => b - a);
  const demand = lengths.map((length) => demandByLength.get(length)!);
  const weights = lengths.map((length) => length + kerf);
  const caps = stockLengths.map((stock) => usable.get(stock)! + kerf);
  let prices = stockLengths.map((stock) => (stockPrices ? stockPrices.get(stock)!.truncMul(PRICE_SCALE) : 0));
  if (stockPrices) prices = prices.map((price) => Math.max(price, 1));

  let optimal = true;
  let rawBoards: RawBoard[];
  try {
    if (demand.reduce((a, b) => a + b, 0) > EXACT_MAX_PIECES) throw new BudgetExceeded();
    rawBoards = new ExactSolver(weights, caps, prices, maxSteps).solve(demand);
  } catch (error) {
    if (!(error instanceof BudgetExceeded)) throw error;
    optimal = false;
    rawBoards = heuristic(weights, caps, prices, demand);
  }

  const boards: Board[] = rawBoards.map(([stockIndex, pattern]) => {
    const stock = stockLengths[stockIndex];
    const cuts: number[] = [];
    lengths.forEach((length, i) => {
      for (let k = 0; k < pattern[i]; k++) cuts.push(length);
    });
    return { stock, cuts, kerf, trim, price: stockPrices ? stockPrices.get(stock)! : null, labels: [] };
  });
  boards.sort(compareCuts);
  return new CutPlan(boards, kerf, optimal, trim);
}
