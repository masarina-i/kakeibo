import { useState } from "react";
import type { FormEvent } from "react";
import { activeItems, MAX_NAME_LENGTH } from "../lib/categories";
import type { CategoryStore } from "../hooks/useCategories";
import type { EntryType } from "../types";

type Props = { cats: CategoryStore; onBack: () => void };

/** 項目（カテゴリ）を、追加・削除するページ。変更はクラウドの項目マスタにも保存される */
export function CategoryEditor({ cats, onBack }: Props) {
  const [type, setType] = useState<EntryType>("expense");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const pick = (t: EntryType) => {
    setType(t);
    setError("");
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const err = cats.add(type, name);
    setError(err ?? "");
    if (!err) setName("");
  };

  const remove = (id: string) => setError(cats.remove(id) ?? "");

  const list = activeItems(cats.items, type);

  return (
    <section>
      <button type="button" className="back" onClick={onBack}>
        ‹ 設定にもどる
      </button>
      <h1>項目の管理</h1>

      <div className="card">
        <div className="seg">
          <label>
            <input type="radio" name="ctype" checked={type === "expense"} onChange={() => pick("expense")} />
            <span>支出</span>
          </label>
          <label>
            <input type="radio" name="ctype" checked={type === "income"} onChange={() => pick("income")} />
            <span>収入</span>
          </label>
        </div>

        <ul style={{ marginTop: 8 }}>
          {list.map((c) => (
            <li key={c.id}>
              <div className="info">
                <div>{c.name}</div>
              </div>
              <button type="button" className="del" aria-label={`${c.name}を削除`} onClick={() => remove(c.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={add} style={{ marginTop: 12 }}>
          <div className="addrow">
            <input
              type="text"
              value={name}
              maxLength={MAX_NAME_LENGTH}
              placeholder="新しい項目名"
              onChange={(e) => setName(e.target.value)}
            />
            <button type="submit" className="primary">
              追加
            </button>
          </div>
          <div className="note" style={{ color: error ? "var(--red)" : undefined }}>
            {error || "項目を消しても、これまでの記録はそのまま残ります。"}
          </div>
        </form>
      </div>

      <div className="btns one">
        <button
          type="button"
          onClick={() => {
            if (window.confirm("項目を、最初の状態に戻しますか？（記録は消えません）")) {
              cats.reset();
              setError("");
            }
          }}
        >
          最初の項目に戻す
        </button>
      </div>
      <div className="note">項目は、ログインしていればクラウドに保存され、他の端末にも反映されます。</div>
    </section>
  );
}
