import type { CategoryItem } from "../types";

/**
 * 端末の項目とサーバーの項目を突き合わせる（記録の mergeEntries と同じ考え方）。
 * 同じ項目（id が同じ）は、updated が新しい方を採用する。
 * - merged : 端末に保存する、突き合わせ後の全項目
 * - toPush : サーバーに送る必要がある項目（サーバーにない、またはサーバーより新しい）
 */
export function mergeCategories(
  local: CategoryItem[],
  remote: CategoryItem[],
): { merged: CategoryItem[]; toPush: CategoryItem[] } {
  const remoteById = new Map(remote.map((r) => [r.id, r]));
  const localIds = new Set(local.map((l) => l.id));

  const toPush = local.filter((l) => {
    const r = remoteById.get(l.id);
    return !r || l.updated > r.updated;
  });

  const merged = local.map((l) => {
    const r = remoteById.get(l.id);
    return r && r.updated > l.updated ? r : l;
  });
  remoteById.forEach((r, id) => {
    if (!localIds.has(id)) merged.push(r);
  });

  return { merged, toPush };
}
