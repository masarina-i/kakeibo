import { CATEGORIES, PAYMENT_METHODS } from "../config";
import type { CategoryItem, EntryType, MasterType } from "../types";

export type CategoryNames = Record<EntryType, string[]>;

const KEY = "kakeibo.categories.v2"; // 項目マスタ（1項目＝1行）
const OLD_KEY = "kakeibo.categories"; // 以前のバージョン（名前の一覧だけ）
export const MAX_NAME_LENGTH = 20;
const TYPES: EntryType[] = ["expense", "income"]; // 以前の保存形式にあった種類
const MASTER_TYPES: MasterType[] = ["expense", "income", "payment"];

/** config.ts の初期の項目名 */
const DEFAULT_NAMES: Record<MasterType, string[]> = {
  expense: CATEGORIES.expense,
  income: CATEGORIES.income,
  payment: PAYMENT_METHODS,
};

/** config.ts の初期の項目。id は決まった形なので、どの端末でも同じ項目として扱われる */
function defaultItems(): CategoryItem[] {
  return MASTER_TYPES.flatMap((type) =>
    DEFAULT_NAMES[type].map((name, i): CategoryItem => ({ id: `d-${type}-${i}`, type, name, order: i, updated: 0 })),
  );
}

const isItem = (x: unknown): x is CategoryItem => {
  const r = x as Partial<CategoryItem> | null;
  return (
    !!r &&
    typeof r.id === "string" &&
    (r.type === "expense" || r.type === "income" || r.type === "payment") &&
    typeof r.name === "string" &&
    r.name.trim() !== "" &&
    typeof r.order === "number" &&
    typeof r.updated === "number"
  );
};

/** 以前の保存形式（名前の一覧）から、項目マスタに変える。なくなっている初期の項目は「削除済み」にする */
function migrateOld(raw: string): CategoryItem[] | null {
  try {
    const old = JSON.parse(raw) as Partial<Record<EntryType, unknown>> | null;
    if (!old) return null;
    const now = Date.now();
    const items: CategoryItem[] = [];
    for (const type of TYPES) {
      const names = Array.isArray(old[type]) ? (old[type] as unknown[]).filter((n): n is string => typeof n === "string" && n.trim() !== "") : [];
      if (names.length === 0) {
        items.push(...defaultItems().filter((d) => d.type === type));
        continue;
      }
      const defaults = defaultItems().filter((d) => d.type === type);
      names.forEach((name, i) => {
        const d = defaults.find((x) => x.name === name);
        items.push(d ? { ...d, order: i } : { id: `c-${now}-${type[0]}${i}`, type, name, order: i, updated: now });
      });
      for (const d of defaults) if (!names.includes(d.name)) items.push({ ...d, deleted: true, updated: now });
    }
    return items;
  } catch {
    return null;
  }
}

/** 支払い方法がまだ1つもない（支払い方法ができる前から使っている）ときは、初期の支払い方法を足す */
function withPaymentDefaults(items: CategoryItem[]): CategoryItem[] {
  if (items.some((i) => i.type === "payment")) return items;
  return [...items, ...defaultItems().filter((d) => d.type === "payment")];
}

/** 端末に保存してある項目マスタ（なければ、前の形式から引き継ぐか、初期の項目） */
export function loadItems(): CategoryItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved)) {
      const items = saved.filter(isItem);
      if (items.length > 0) return withPaymentDefaults(items);
    }
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const migrated = migrateOld(old);
      if (migrated) return withPaymentDefaults(migrated);
    }
  } catch {
    // 読めないときは、初期の項目を使う
  }
  return defaultItems();
}

export function saveItems(items: CategoryItem[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // 保存できない環境では、今の画面だけに反映される
  }
}

/** 使える項目（削除済みを除く）を、種類ごとに、並び順で返す */
export function activeItems(items: CategoryItem[], type: MasterType): CategoryItem[] {
  return items.filter((i) => i.type === type && !i.deleted).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

/** 入力フォームの選択肢（名前だけ） */
export function activeNames(items: CategoryItem[]): CategoryNames {
  return { expense: activeItems(items, "expense").map((i) => i.name), income: activeItems(items, "income").map((i) => i.name) };
}

/** 入力フォームの、支払い方法の選択肢（名前だけ） */
export function activePayments(items: CategoryItem[]): string[] {
  return activeItems(items, "payment").map((i) => i.name);
}

type Result = { items: CategoryItem[]; error?: string };

/** 項目を足す。名前がだめなときは、理由を error で返す */
export function addItem(items: CategoryItem[], type: MasterType, raw: string): Result {
  const name = raw.trim();
  if (!name) return { items, error: "項目名を入力してください" };
  if (name.length > MAX_NAME_LENGTH) return { items, error: `${MAX_NAME_LENGTH}文字までです` };
  const current = activeItems(items, type);
  if (current.some((i) => i.name === name)) return { items, error: "同じ名前があります" };
  const now = Date.now();
  const order = current.reduce((m, i) => Math.max(m, i.order), -1) + 1;
  return { items: [...items, { id: `c-${now}`, type, name, order, updated: now }] };
}

/** 項目を消す（消さずに、削除済みの印を付ける）。最後の1つは消せない */
export function removeItem(items: CategoryItem[], id: string): Result {
  const target = items.find((i) => i.id === id);
  if (!target) return { items };
  if (activeItems(items, target.type).length <= 1) return { items, error: "項目は、最低1つ必要です" };
  const now = Date.now();
  return { items: items.map((i) => (i.id === id ? { ...i, deleted: true, updated: now } : i)) };
}

/** 指定した種類だけ、config.ts の初期の項目に戻す（足した項目は削除済みにする。他の端末にも伝わる） */
export function resetItems(items: CategoryItem[], type: MasterType): CategoryItem[] {
  const now = Date.now();
  const defaults = defaultItems().filter((d) => d.type === type);
  const defaultIds = new Set(defaults.map((d) => d.id));
  const restored = defaults.map((d) => ({ ...d, updated: now }));
  const custom = items.filter((i) => i.type === type && !defaultIds.has(i.id)).map((i) => ({ ...i, deleted: true, updated: now }));
  const others = items.filter((i) => i.type !== type);
  return [...others, ...restored, ...custom];
}
