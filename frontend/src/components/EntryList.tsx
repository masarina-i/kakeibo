import type { Entry } from "../types";
import { shortDate, yen } from "../lib/format";

type Props = {
  entries: Entry[];
  onDelete: (id: number) => void;
  emptyText: string;
};

/** 記録の一覧（削除ボタン付き） */
export function EntryList({ entries, onDelete, emptyText }: Props) {
  if (entries.length === 0) return <div className="empty">{emptyText}</div>;

  const confirmDelete = (id: number) => {
    if (window.confirm("この記録を削除しますか？")) onDelete(id);
  };

  return (
    <ul>
      {entries.map((e) => (
        <li key={e.id}>
          <div className="info">
            <div>{e.category}</div>
            <small>
              {shortDate(e.date)}
              {e.paymentmethod ? ` ・ ${e.paymentmethod}` : ""}
              {e.memo ? ` ・ ${e.memo}` : ""}
            </small>
          </div>
          <div className={`amt ${e.type === "income" ? "inc" : "exp"}`}>
            {e.type === "income" ? "+" : "−"}
            {yen(e.amount)}
          </div>
          <button className="del" aria-label="削除" onClick={() => confirmDelete(e.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
