import { useCallback, useRef, useState } from "react";
import type { Entry, NewEntry } from "../types";
import { loadEntries, saveEntries } from "../lib/storage";

/**
 * 記録の一覧を持ち、端末に保存する。
 * - add / remove : 画面からの操作。version が増えるので、同期のきっかけになる
 * - replaceAll   : 同期の結果を入れる。version は増えない（同期が繰り返されないように）
 */
export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [version, setVersion] = useState(0);
  const latest = useRef(entries); // 通信中でも、いつでも最新の一覧を読めるように

  const replaceAll = useCallback((next: Entry[]) => {
    latest.current = next;
    setEntries(next);
    saveEntries(next);
  }, []);

  const getEntries = useCallback(() => latest.current, []);

  const add = useCallback(
    (n: NewEntry) => {
      const now = Date.now();
      replaceAll([...latest.current, { ...n, id: now, updated: now }]);
      setVersion((v) => v + 1);
    },
    [replaceAll],
  );

  /** 削除は、消さずに「deleted」の印を付ける（他の端末にも削除を伝えるため） */
  const remove = useCallback(
    (id: number) => {
      const now = Date.now();
      replaceAll(latest.current.map((e) => (e.id === id ? { ...e, deleted: true, updated: now } : e)));
      setVersion((v) => v + 1);
    },
    [replaceAll],
  );

  return { entries, version, add, remove, replaceAll, getEntries };
}
