import { useState } from "react";
import type { FormEvent } from "react";
import { activeItems, MAX_NAME_LENGTH } from "../lib/categories";
import type { CategoryStore } from "../hooks/useCategories";
import type { MasterType } from "../types";

type Props = {
  cats: CategoryStore;
  /** "category" … 支出・収入の項目、"payment" … 支払い方法 */
  kind: "category" | "payment";
  onBack: () => void;
};

/** 項目（カテゴリ・支払い方法）を、追加・削除するページ。変更はクラウドの項目マスタにも保存される */
export function CategoryEditor({ cats, kind, onBack }: Props) {
  const isPayment = kind === "payment";
  const [tab, setTab] = useState<"expense" | "income">("expense");
  const type: MasterType = isPayment ? "payment" : tab;
  const label = isPayment ? "支払い方法" : "項目";
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const pick = (t: "expense" | "income") => {
    setTab(t);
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
      <h1>{isPayment ? "支払い方法の管理" : "項目の管理"}</h1>

      <div className="card">
        {!isPayment && (
          <div className="seg">
            <label>
              <input type="radio" name="ctype" checked={tab === "expense"} onChange={() => pick("expense")} />
              <span>支出</span>
            </label>
            <label>
              <input type="radio" name="ctype" checked={tab === "income"} onChange={() => pick("income")} />
              <span>収入</span>
            </label>
          </div>
        )}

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
              placeholder={isPayment ? "新しい支払い方法" : "新しい項目名"}
              onChange={(e) => setName(e.target.value)}
            />
            <button type="submit" className="primary">
              追加
            </button>
          </div>
          <div className="note" style={{ color: error ? "var(--red)" : undefined }}>
            {error || `${label}を消しても、これまでの記録はそのまま残ります。`}
          </div>
        </form>
      </div>

      <div className="btns one">
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`${isPayment ? "支払い方法" : tab === "expense" ? "支出の項目" : "収入の項目"}を、最初の状態に戻しますか？（記録は消えません）`)) {
              cats.reset(type);
              setError("");
            }
          }}
        >
          最初に戻す
        </button>
      </div>
      <div className="note">ログインしていれば、クラウドに保存され、他の端末にも反映されます。</div>
    </section>
  );
}
