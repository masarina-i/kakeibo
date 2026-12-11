import { useState } from "react";
import type { FormEvent } from "react";
import { addName, loadCategories, MAX_NAME_LENGTH, resetCategories, saveCategories } from "../lib/categories";
import type { EntryType } from "../types";

type Props = { onBack: () => void };

/** 項目（カテゴリ）を、追加・削除するページ */
export function CategoryEditor({ onBack }: Props) {
  const [cats, setCats] = useState(loadCategories);
  const [type, setType] = useState<EntryType>("expense");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const update = (next: typeof cats) => {
    setCats(next);
    saveCategories(next);
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    const r = addName(cats[type], name);
    if (r.error) return setError(r.error);
    update({ ...cats, [type]: r.list });
    setName("");
    setError("");
  };

  const remove = (c: string) => {
    if (cats[type].length <= 1) return setError("項目は、最低1つ必要です");
    update({ ...cats, [type]: cats[type].filter((x) => x !== c) });
    setError("");
  };

  const list = cats[type];

  return (
    <section>
      <button type="button" className="back" onClick={onBack}>
        ‹ 設定にもどる
      </button>
      <h1>項目の管理</h1>

      <div className="card">
        <div className="seg">
          <label>
            <input type="radio" name="ctype" checked={type === "expense"} onChange={() => { setType("expense"); setError(""); }} />
            <span>支出</span>
          </label>
          <label>
            <input type="radio" name="ctype" checked={type === "income"} onChange={() => { setType("income"); setError(""); }} />
            <span>収入</span>
          </label>
        </div>

        <ul style={{ marginTop: 8 }}>
          {list.map((c) => (
            <li key={c}>
              <div className="info">
                <div>{c}</div>
              </div>
              <button type="button" className="del" aria-label={`${c}を削除`} onClick={() => remove(c)}>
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
              setCats(resetCategories());
              setError("");
            }
          }}
        >
          最初の項目に戻す
        </button>
      </div>
      <div className="note">項目は、この端末の中に保存されます。</div>
    </section>
  );
}
