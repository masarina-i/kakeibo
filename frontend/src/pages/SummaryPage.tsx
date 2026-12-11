import { useMemo, useState } from "react";
import { Calendar } from "../components/Calendar";
import { CategoryBars } from "../components/CategoryBars";
import { EntryList } from "../components/EntryList";
import { MonthSwitcher } from "../components/MonthSwitcher";
import { longDay, yen } from "../lib/format";
import { entriesOfMonth, expenseByCategory, sortNewestFirst, totals } from "../lib/summary";
import type { Entry } from "../types";

type Props = {
  entries: Entry[];
  ym: string;
  onYmChange: (ym: string) => void;
  onDelete: (id: number) => void;
  onPickDate: (date: string) => void; // 「この日に入力」
};

/** サマリーページ：月の合計、カテゴリ別、一覧／カレンダー */
export function SummaryPage({ entries, ym, onYmChange, onDelete, onPickDate }: Props) {
  const [mode, setMode] = useState<"list" | "calendar">("list");
  const [selected, setSelected] = useState<string | null>(null);

  const month = useMemo(() => entriesOfMonth(entries, ym), [entries, ym]);
  const sum = totals(month);
  const categories = expenseByCategory(month);

  // 選んだ日が、表示中の月でなければ、選択なしとして扱う
  const day = selected && selected.startsWith(ym) ? selected : null;
  const shown = sortNewestFirst(day ? month.filter((e) => e.date === day) : month);

  const changeMode = (m: "list" | "calendar") => {
    setMode(m);
    if (m === "list") setSelected(null);
  };

  return (
    <section>
      <h1>サマリー</h1>

      <div className="card">
        <MonthSwitcher ym={ym} onChange={onYmChange} />
        <div className="summary">
          <div>
            <small>収入</small>
            <b className={sum.income > 0 ? "inc" : ""}>{yen(sum.income)}</b>
          </div>
          <div>
            <small>支出</small>
            <b className={sum.expense > 0 ? "exp" : ""}>{yen(sum.expense)}</b>
          </div>
          <div>
            <small>残り</small>
            <b className={sum.balance < 0 ? "exp" : sum.balance > 0 ? "inc" : ""}>{yen(sum.balance)}</b>
          </div>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="card">
          <strong>カテゴリ別の支出</strong>
          <CategoryBars data={categories} total={sum.expense} />
        </div>
      )}

      <div className="tabs">
        <button className={mode === "list" ? "on" : ""} onClick={() => changeMode("list")}>
          一覧
        </button>
        <button className={mode === "calendar" ? "on" : ""} onClick={() => changeMode("calendar")}>
          カレンダー
        </button>
      </div>

      {mode === "calendar" && (
        <div className="card">
          <Calendar ym={ym} entries={month} selected={day} onSelect={(d) => setSelected(d === day ? null : d)} />
          <div className="note">日付をタップすると、その日の記録だけを表示します。もう一度タップで解除です。</div>
        </div>
      )}

      <div className="card">
        {day && (
          <div className="daybar">
            <span className="daylabel">{longDay(day)}の記録</span>
            <button type="button" onClick={() => onPickDate(day)}>
              この日に入力
            </button>
            <button type="button" onClick={() => setSelected(null)}>
              解除
            </button>
          </div>
        )}
        <EntryList entries={shown} onDelete={onDelete} emptyText="この月の記録はまだありません" />
      </div>
    </section>
  );
}
