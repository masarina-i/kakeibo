import { EntryForm } from "../components/EntryForm";
import { EntryList } from "../components/EntryList";
import { RECENT_COUNT } from "../config";
import { recentEntries } from "../lib/summary";
import type { CategoryNames } from "../lib/categories";
import type { Entry, NewEntry } from "../types";

type Props = {
  entries: Entry[];
  categories: CategoryNames;
  payments: string[];
  date: string;
  onDateChange: (date: string) => void;
  onAdd: (entry: NewEntry) => void;
  onDelete: (id: number) => void;
  syncStatus: string;
};

/** 入力ページ：入力フォームと、最近の入力 */
export function InputPage({ entries, categories, payments, date, onDateChange, onAdd, onDelete, syncStatus }: Props) {
  return (
    <section>
      <h1>入力</h1>
      <div className="card">
        <EntryForm categories={categories} payments={payments} date={date} onDateChange={onDateChange} onAdd={onAdd} />
      </div>
      <div className="card">
        <strong>最近の入力</strong>
        <EntryList entries={recentEntries(entries, RECENT_COUNT)} onDelete={onDelete} emptyText="まだ記録がありません" />
      </div>
      <div className="note">{syncStatus}</div>
    </section>
  );
}
