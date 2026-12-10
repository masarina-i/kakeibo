import type { Entry } from "../types";

/** 新しい順（日付 → 作成順）に並べる */
export const sortNewestFirst = (list: Entry[]): Entry[] =>
  [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

/** 指定した年月（"2026-12"）の記録だけ。削除済みは除く */
export const entriesOfMonth = (all: Entry[], ym: string): Entry[] =>
  all.filter((e) => !e.deleted && e.date.startsWith(ym));

/** 直近の記録 */
export const recentEntries = (all: Entry[], count: number): Entry[] =>
  sortNewestFirst(all.filter((e) => !e.deleted)).slice(0, count);

/** 収入・支出・残りの合計 */
export function totals(list: Entry[]): { income: number; expense: number; balance: number } {
  let income = 0;
  let expense = 0;
  for (const e of list) {
    if (e.type === "income") income += e.amount;
    else expense += e.amount;
  }
  return { income, expense, balance: income - expense };
}

/** カテゴリ別の支出（多い順） */
export function expenseByCategory(list: Entry[]): [string, number][] {
  const sums = new Map<string, number>();
  for (const e of list) {
    if (e.type === "expense") sums.set(e.category, (sums.get(e.category) ?? 0) + e.amount);
  }
  return [...sums.entries()].sort((a, b) => b[1] - a[1]);
}

/** 日ごとの収入・支出の合計（キーは「日」の数字） */
export function sumsByDay(list: Entry[]): Map<number, { income: number; expense: number }> {
  const days = new Map<number, { income: number; expense: number }>();
  for (const e of list) {
    const day = Number(e.date.slice(8));
    const s = days.get(day) ?? { income: 0, expense: 0 };
    if (e.type === "income") s.income += e.amount;
    else s.expense += e.amount;
    days.set(day, s);
  }
  return days;
}
