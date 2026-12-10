import type { Entry } from "../types";

/**
 * 端末の記録とサーバーの記録を突き合わせる。
 * 同じ記録（id が同じ）は、updated が新しい方を採用する。
 * - merged : 端末に保存する、突き合わせ後の全記録
 * - toPush : サーバーに送る必要がある記録（サーバーにない、またはサーバーより新しい）
 */
export function mergeEntries(local: Entry[], remote: Entry[]): { merged: Entry[]; toPush: Entry[] } {
  const remoteById = new Map(remote.map((r) => [Number(r.id), { ...r, id: Number(r.id) }]));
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
