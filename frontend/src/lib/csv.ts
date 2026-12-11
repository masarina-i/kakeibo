import type { Entry } from "../types";

/** すべての記録を、CSVファイルとしてダウンロードする（Excelで文字化けしないよう、先頭に BOM を付ける） */
export function downloadCsv(all: Entry[]): void {
  const rows: (string | number)[][] = [["日付", "種別", "カテゴリ", "支払い方法", "金額", "メモ"]];
  all
    .filter((e) => !e.deleted)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((e) => rows.push([e.date, e.type === "income" ? "収入" : "支出", e.category, e.paymentmethod, e.amount, e.memo]));

  const csv = "﻿" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "kakeibo.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
