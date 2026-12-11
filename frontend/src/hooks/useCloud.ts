import { useCallback, useEffect, useRef, useState } from "react";
import type { CategoryItem, Entry } from "../types";
import { ApiError, fetchRemote, fetchRemoteCategories, pushCategories, pushEntries } from "../lib/api";
import { fetchAuth, goLogin, goLogout } from "../lib/auth";
import { mergeCategories } from "../lib/mergeCategories";
import { mergeEntries } from "../lib/merge";
import { loadUser, saveUser } from "../lib/storage";

/** クラウド同期とログインの状態 */
export function useCloud(
  getEntries: () => Entry[],
  replaceAll: (e: Entry[]) => void,
  getCategories: () => CategoryItem[],
  replaceCategories: (c: CategoryItem[]) => void,
) {
  const [available, setAvailable] = useState(location.protocol !== "file:");
  const [user, setUser] = useState<string | null>(loadUser);
  const [status, setStatus] = useState("");
  const userRef = useRef(user);
  const busy = useRef(false);
  const again = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const updateUser = useCallback((u: string | null) => {
    userRef.current = u;
    setUser(u);
    saveUser(u);
  }, []);

  /** 1回分の同期：サーバーと突き合わせて、端末に保存し、足りない分をサーバーに送る */
  const syncOnce = useCallback(async () => {
    setStatus("同期中…");
    try {
      const remote = await fetchRemote();
      const { merged, toPush } = mergeEntries(getEntries(), remote);
      replaceAll(merged);
      await pushEntries(toPush);
      // 項目マスタも、同じように突き合わせる
      const remoteCats = await fetchRemoteCategories();
      const cats = mergeCategories(getCategories(), remoteCats);
      replaceCategories(cats.merged);
      await pushCategories(cats.toPush);
      setStatus("同期済み " + new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        updateUser(null);
        setStatus("ログインの有効期限が切れました。もう一度ログインしてください");
      } else {
        const msg = e instanceof Error ? e.message : "通信エラー";
        setStatus(`同期できませんでした（${msg}）。データは端末に保存されています`);
      }
    }
  }, [getEntries, replaceAll, getCategories, replaceCategories, updateUser]);

  /** 同期中に変更があった場合は、終わってからもう一度行う */
  const sync = useCallback(async () => {
    if (!userRef.current) return;
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    try {
      do {
        again.current = false;
        await syncOnce();
      } while (again.current && userRef.current);
    } finally {
      busy.current = false;
    }
  }, [syncOnce]);

  /** 記録を変えたあと、少し待ってから同期する */
  const schedule = useCallback(() => {
    if (!userRef.current) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void sync(), 800);
  }, [sync]);

  useEffect(() => {
    if (location.protocol === "file:") return;
    let cancelled = false;
    void (async () => {
      const auth = await fetchAuth();
      if (cancelled) return;
      if (!auth) {
        setStatus("オフラインのため、同期は接続後に行います");
        return;
      }
      setAvailable(auth.available);
      if (auth.available) {
        updateUser(auth.user);
        if (auth.user) await sync();
      }
    })();
    const onVisible = () => {
      if (!document.hidden) void sync();
    };
    const onOnline = () => void sync();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
    };
  }, [sync, updateUser]);

  const login = useCallback(() => goLogin(), []);
  const logout = useCallback(() => {
    updateUser(null);
    goLogout();
  }, [updateUser]);

  return { available, user, status, sync, schedule, login, logout };
}

export type CloudState = ReturnType<typeof useCloud>;
