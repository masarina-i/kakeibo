import type { EntryType } from "./types";

// ★ よく変える設定は、ここにまとめています。

/** カテゴリ（項目）の一覧。名前を足したり、並べ替えたりできます。 */
export const CATEGORIES: Record<EntryType, string[]> = {
  expense: ["食費", "日用品", "交通費", "住居・光熱費", "通信費", "娯楽", "衣服・美容", "医療", "その他"],
  income: ["給料", "副収入", "その他"],
};

/** 入力ページに出す「最近の入力」の件数 */
export const RECENT_COUNT = 8;

/**
 * 設定ページで選べる「テーマカラー」の候補。
 * カラーコードを、好きなだけ書き足せます（例: "#d53f8c"）。
 * 1つ目が、最初に使われる色です。
 */
export const THEME_COLORS: string[] = [
  "#2f855a", // グリーン（初期）
  "#8B5E3C", // モカ
  "#3182ce", // ブルー
  "#d53f8c", // ピンク
  "#805ad5", // パープル
  "#dd6b20", // オレンジ
  "#FFD1DC", // パステルピンク
  "#AFEEEE", //パステルターコイズ
];
