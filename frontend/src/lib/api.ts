import type { CategoryItem, Entry } from "../types";

/** サーバー（backend）との通信 */

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, method: "GET" | "POST", body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw new ApiError(401, "ログインが必要です");
  if (res.status === 403) throw new ApiError(403, "このアカウントは許可されていません");
  if (!res.ok) throw new ApiError(res.status, `サーバーエラー（${res.status}）`);
  return (await res.json()) as T;
}

/** サーバーにある自分の記録を、すべて取得する */
export async function fetchRemote(): Promise<Entry[]> {
  const data = await request<{ items: Entry[] }>("/api/entries", "GET");
  return data.items;
}

/** 記録をサーバーに送る（100件ずつ） */
export async function pushEntries(list: Entry[]): Promise<void> {
  for (let i = 0; i < list.length; i += 100) {
    await request("/api/entries", "POST", { items: list.slice(i, i + 100) });
  }
}

/** サーバーにある自分の項目マスタを、すべて取得する */
export async function fetchRemoteCategories(): Promise<CategoryItem[]> {
  const data = await request<{ items: CategoryItem[] }>("/api/categories", "GET");
  return data.items;
}

/** 項目マスタをサーバーに送る（100件ずつ） */
export async function pushCategories(list: CategoryItem[]): Promise<void> {
  for (let i = 0; i < list.length; i += 100) {
    await request("/api/categories", "POST", { items: list.slice(i, i + 100) });
  }
}
