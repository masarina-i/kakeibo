import type { Entry } from "../types";
import { today } from "../lib/format";
import { sumsByDay } from "../lib/summary";

type Props = {
  ym: string; // "2026-12"
  entries: Entry[]; // その月の記録
  selected: string | null;
  onSelect: (date: string) => void;
};

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/** 月のカレンダー。日ごとの収入・支出の合計を出す */
export function Calendar({ ym, entries, selected, onSelect }: Props) {
  const [y, m] = ym.split("-").map(Number);
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  const sums = sumsByDay(entries);
  const todayStr = today();

  const cells = [];
  for (let k = 0; k < firstWeekday; k++) cells.push(<div key={`blank${k}`} className="day blank" />);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${ym}-${String(d).padStart(2, "0")}`;
    const weekday = (firstWeekday + d - 1) % 7;
    const s = sums.get(d);
    const cls = ["day", date === todayStr ? "today" : "", date === selected ? "sel" : ""].join(" ").trim();
    cells.push(
      <button key={d} className={cls} onClick={() => onSelect(date)}>
        <span className={`n ${weekday === 0 ? "sun" : weekday === 6 ? "sat" : ""}`}>{d}</span>
        {s && s.income > 0 && <span className="i">+{s.income.toLocaleString("ja-JP")}</span>}
        {s && s.expense > 0 && <span className="e">−{s.expense.toLocaleString("ja-JP")}</span>}
      </button>,
    );
  }

  return (
    <div className="cal">
      {WEEKDAYS.map((w) => (
        <div key={w} className="wd">
          {w}
        </div>
      ))}
      {cells}
    </div>
  );
}
