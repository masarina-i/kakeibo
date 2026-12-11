import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CategoryNames } from "../lib/categories";
import type { EntryType, NewEntry } from "../types";

type Props = {
  categories: CategoryNames;
  payments: string[];
  date: string;
  onDateChange: (date: string) => void;
  onAdd: (entry: NewEntry) => void;
};

/** 記録の入力フォーム */
export function EntryForm({ categories: cats, payments, date, onDateChange, onAdd }: Props) {
  const [type, setType] = useState<EntryType>("expense");
  const [picked, setPicked] = useState("");
  // 選んだ項目が（削除や同期で）なくなっていたら、先頭の項目にする
  const category = cats[type].includes(picked) ? picked : cats[type][0];
  const [pickedPay, setPickedPay] = useState("");
  const payment = payments.includes(pickedPay) ? pickedPay : (payments[0] ?? "");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const changeType = (t: EntryType) => {
    setType(t);
    setPicked("");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = parseInt(amount, 10);
    if (!(n > 0) || !date) return;
    onAdd({ type, date, amount: n, category, payment: type === "expense" ? payment : "", memo: memo.trim() });
    setAmount("");
    setMemo("");
    setToast("追加しました");
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2000);
  };

  return (
    <form onSubmit={submit}>
      <div className="seg">
        <label>
          <input type="radio" name="type" checked={type === "expense"} onChange={() => changeType("expense")} />
          <span>支出</span>
        </label>
        <label>
          <input type="radio" name="type" checked={type === "income"} onChange={() => changeType("income")} />
          <span>収入</span>
        </label>
      </div>
      <div className="row">
        <input type="date" value={date} onChange={(e) => onDateChange(e.target.value)} required />
        <input
          type="number"
          inputMode="numeric"
          min={1}
          placeholder="金額（円）"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>
      <select value={category} onChange={(e) => setPicked(e.target.value)}>
        {cats[type].map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      {type === "expense" && (
        <select value={payment} onChange={(e) => setPickedPay(e.target.value)} aria-label="支払い方法">
          {payments.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      )}
      <input type="text" placeholder="メモ（任意）" maxLength={50} value={memo} onChange={(e) => setMemo(e.target.value)} />
      <button className="primary" type="submit">
        追加
      </button>
      <div className="toast" aria-live="polite">
        {toast}
      </div>
    </form>
  );
}
