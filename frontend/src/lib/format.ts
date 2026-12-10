/** 金額を「¥1,200」の形にする */
export const yen = (n: number): string => "¥" + Math.round(n).toLocaleString("ja-JP");

/** 今日の日付（日本時間の端末の日付）を "2026-12-06" の形で返す */
export const today = (): string => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

/** Date を "2026-12" の形（年月）にする */
export const monthKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

/** "2026-12" を、delta か月ずらす（-1 で前の月） */
export const shiftMonth = (ym: string, delta: number): string => {
  const [y, m] = ym.split("-").map(Number);
  return monthKey(new Date(y, m - 1 + delta, 1));
};

/** "2026-12" → "2026年12月" */
export const monthLabel = (ym: string): string => {
  const [y, m] = ym.split("-");
  return `${y}年${Number(m)}月`;
};

/** "2026-12-06" → "12/06" */
export const shortDate = (date: string): string => date.slice(5).replace("-", "/");

/** "2026-12-06" → "12月6日" */
export const longDay = (date: string): string => `${Number(date.slice(5, 7))}月${Number(date.slice(8))}日`;
