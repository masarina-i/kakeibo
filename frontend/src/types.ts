export type EntryType = "income" | "expense";

/** 項目マスタの種類。支出・収入のカテゴリと、支払い方法 */
export type MasterType = EntryType | "payment";

/** 1件の記録。クラウド（Cosmos DB）にも、同じ形で保存されます。 */
export interface Entry {
  id: number; // 作成した時刻（ミリ秒）。記録の見分けに使う
  type: EntryType;
  date: string; // "2026-12-06"
  amount: number;
  category: string;
  payment: string; // 支払い方法（支出のとき。収入は空）
  memo: string;
  deleted?: boolean; // 削除した記録は、他の端末に伝えるため、印だけ付けて残す
  updated: number; // 最後に変えた時刻。同期のとき、新しい方を採用するのに使う
}

/** 項目マスタの1行。クラウド（Cosmos DB の categories コンテナー）にも、同じ形で保存されます。 */
export interface CategoryItem {
  id: string; // 初期の項目は "d-expense-0" のような決まった id。自分で足した項目は "c-時刻"
  type: MasterType;
  name: string;
  order: number; // 並び順（小さいほど上）
  deleted?: boolean; // 削除した項目は、他の端末に伝えるため、印だけ付けて残す
  updated: number; // 最後に変えた時刻。同期のとき、新しい方を採用するのに使う
}

/** 入力フォームから渡される、新しい記録 */
export type NewEntry = Omit<Entry, "id" | "updated" | "deleted">;

export type PageName = "input" | "summary" | "settings";
