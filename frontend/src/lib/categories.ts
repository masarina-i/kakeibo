import { CATEGORIES } from "../config";
import type { EntryType } from "../types";

export type CategoryMap = Record<EntryType, string[]>;

const KEY = "kakeibo.categories";
export const MAX_NAME_LENGTH = 20;

const initial = (): CategoryMap => ({ expense: [...CATEGORIES.expense], income: [...CATEGORIES.income] });

const isNameList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === "string" && s.trim() !== "");

/** 保存してある項目（なければ、config.ts の初期の項目） */
export function loadCategories(): CategoryMap {
  const base = initial();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved && isNameList(saved.expense)) base.expense = saved.expense;
    if (saved && isNameList(saved.income)) base.income = saved.income;
  } catch {
    // 読めないときは、初期の項目を使う
  }
  return base;
}

export function saveCategories(map: CategoryMap): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    // 保存できない環境では、今の画面だけに反映される
  }
}

export function resetCategories(): CategoryMap {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 何もしない
  }
  return initial();
}

/** 項目を足す。名前がだめなときは、理由を error で返す */
export function addName(list: string[], raw: string): { list: string[]; error?: string } {
  const name = raw.trim();
  if (!name) return { list, error: "項目名を入力してください" };
  if (name.length > MAX_NAME_LENGTH) return { list, error: `${MAX_NAME_LENGTH}文字までです` };
  if (list.includes(name)) return { list, error: "同じ名前の項目があります" };
  return { list: [...list, name] };
}
