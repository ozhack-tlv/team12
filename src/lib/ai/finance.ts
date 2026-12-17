// Pure financial math, shared by the server (tool results) and the browser (interactive simulator).
// Models the language model never does the arithmetic itself: it calls this.
export type Scenario = { name: string; rate: number; shock?: number };
export type SimInput = { initial: number; monthly: number; years: number };
export type Series = { name: string; rate: number; shock?: number; points: number[]; deposited: number; final: number };

const clampNum = (n: unknown, min: number, max: number, d = 0) => (typeof n === "number" && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d);

/** Balance at the end of every year (index 0 = start). `shock` replaces the return of year 1 (e.g. -25 for a bad first year). */
export function growth(input: SimInput, sc: Scenario): Series {
  const initial = clampNum(input.initial, 0, 10_000_000);
  const monthly = clampNum(input.monthly, 0, 1_000_000);
  const years = Math.round(clampNum(input.years, 1, 60, 10));
  const points = [initial];
  let b = initial;
  for (let y = 1; y <= years; y++) {
    const annual = y === 1 && typeof sc.shock === "number" ? sc.shock : sc.rate;
    const m = Math.pow(1 + annual / 100, 1 / 12) - 1;
    for (let i = 0; i < 12; i++) b = b * (1 + m) + monthly;
    points.push(Math.max(0, b));
  }
  return { name: sc.name, rate: sc.rate, shock: sc.shock, points, deposited: initial + monthly * 12 * years, final: points[points.length - 1] };
}
export const runScenarios = (input: SimInput, scs: Scenario[]) => scs.slice(0, 5).map((s) => growth(input, s));

/** Real value after inflation: nominal / (1+inflation)^years. */
export const realValue = (nominal: number, inflationPct: number, years: number) => nominal / Math.pow(1 + inflationPct / 100, years);
