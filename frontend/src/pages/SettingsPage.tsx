import { useState } from "react";
import { CategoryEditor } from "../components/CategoryEditor";
import { SyncPanel } from "../components/SyncPanel";
import { ThemePicker } from "../components/ThemePicker";
import type { CategoryStore } from "../hooks/useCategories";
import type { CloudState } from "../hooks/useCloud";
import { downloadCsv } from "../lib/csv";
import type { Entry } from "../types";

type Props = { cloud: CloudState; entries: Entry[]; cats: CategoryStore };

/** 設定ページ：項目の管理、テーマカラー、クラウド同期、CSVの書き出し */
export function SettingsPage({ cloud, entries, cats }: Props) {
  const [view, setView] = useState<"main" | "categories">("main");

  if (view === "categories") return <CategoryEditor cats={cats} onBack={() => setView("main")} />;

  return (
    <section>
      <h1>設定</h1>
      <button type="button" className="card linkrow" onClick={() => setView("categories")}>
        <span>
          <strong>項目の管理</strong>
          <span className="note" style={{ display: "block", marginTop: 2 }}>
            支出・収入の項目を、追加・削除します
          </span>
        </span>
        <span aria-hidden="true">›</span>
      </button>
      <ThemePicker />
      <SyncPanel cloud={cloud} />
      <div className="card">
        <strong>データの書き出し</strong>
        <div className="note">すべての記録を、表計算ソフトで開けるCSVファイルにします。</div>
        <div className="btns one" style={{ marginTop: 10 }}>
          <button type="button" onClick={() => downloadCsv(entries)}>
            CSVで書き出す
          </button>
        </div>
      </div>
    </section>
  );
}
