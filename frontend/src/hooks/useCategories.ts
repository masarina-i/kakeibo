import { useCallback, useRef, useState } from "react";
import type { CategoryItem, MasterType } from "../types";
import { addItem, loadItems, removeItem, resetItems, saveItems } from "../lib/categories";

/**
 * 項目マスタを持ち、端末に保存する（記録の useEntries と同じ作り）。
 * - add / remove / reset : 画面からの操作。version が増えるので、同期のきっかけになる
 * - replaceAll           : 同期の結果を入れる。version は増えない
 * add / remove は、うまくいかなかったときだけ、理由の文章を返す。
 */
export function useCategories() {
  const [items, setItems] = useState<CategoryItem[]>(loadItems);
  const [version, setVersion] = useState(0);
  const latest = useRef(items);

  const replaceAll = useCallback((next: CategoryItem[]) => {
    latest.current = next;
    setItems(next);
    saveItems(next);
  }, []);

  const getItems = useCallback(() => latest.current, []);

  const apply = useCallback(
    (r: { items: CategoryItem[]; error?: string }) => {
      if (r.error) return r.error;
      replaceAll(r.items);
      setVersion((v) => v + 1);
      return undefined;
    },
    [replaceAll],
  );

  const add = useCallback((type: MasterType, name: string) => apply(addItem(latest.current, type, name)), [apply]);
  const remove = useCallback((id: string) => apply(removeItem(latest.current, id)), [apply]);
  const reset = useCallback((type: MasterType) => apply({ items: resetItems(latest.current, type) }), [apply]);

  return { items, version, add, remove, reset, replaceAll, getItems };
}

export type CategoryStore = ReturnType<typeof useCategories>;
