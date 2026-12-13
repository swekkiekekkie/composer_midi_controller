/**
 * Spread items of different heights over at most `count` columns, keeping their order, as evenly
 * as possible. (CSS columns only look at the tallest one: a long first family would leave the
 * others piled up in the second column, with the rest of the width empty.)
 */
export function spreadOverColumns<T>(items: T[], height: (item: T) => number, count: number): T[][] {
  // best[i]: the most even way to place the first i items, measured by the squared column heights.
  let best: { cost: number; columns: T[][] }[] = items.map(() => ({ cost: Infinity, columns: [] }));
  best = [{ cost: 0, columns: [] }, ...best];
  for (let c = 0; c < Math.max(1, count); c++) {
    best = best.map((current, end) => {
      let result = current;
      let sum = 0;
      for (let from = end - 1; from >= 0; from--) {
        sum += height(items[from]!);
        const cost = best[from]!.cost + sum * sum;
        if (cost < result.cost) result = { cost, columns: [...best[from]!.columns, items.slice(from, end)] };
      }
      return result;
    });
  }
  return best.at(-1)!.columns;
}
