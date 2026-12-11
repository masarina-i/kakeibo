import type { Entry } from "../types";

// 端末（ブラウザ）の中への保存。キー名は、以前のバージョンと同じなので、記録は引き継がれます。
const ENTRIES_KEY = "kakeibo.v1";
const USER_KEY = "kakeibo.user";

export function loadEntries(): Entry[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(ENTRIES_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.map((r: Partial<Entry>): Entry => ({
      id: Number(r.id),
      type: r.type === "income" ? "income" : "expense",
      date: String(r.date ?? ""),
      amount: Number(r.amount) || 0,
      category: String(r.category ?? ""),
      payment: String(r.payment ?? ""), // 以前の記録には、支払い方法がない
      memo: String(r.memo ?? ""),
      deleted: !!r.deleted,
      updated: Number(r.updated) || Number(r.id), // 古いデータには updated がないので、id で代用する
    }));
  } catch {
    return [];
  }
}

export function saveEntries(entries: Entry[]): void {
  try {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch {
    /* 保存できない環境（プライベートモードなど）では、何もしない */
  }
}

/** 最後にログインしていたユーザー名（オフラインでも画面に出すため） */
export function loadUser(): string | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return typeof v === "string" ? v : null;
  } catch {
    return null;
  }
}

export function saveUser(user: string | null): void {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch {
    /* 何もしない */
  }
}
