import { useEffect, useState } from "react";
import { TabBar } from "./components/TabBar";
import { useCategories } from "./hooks/useCategories";
import { useCloud } from "./hooks/useCloud";
import { useEntries } from "./hooks/useEntries";
import { activeNames, activePayments } from "./lib/categories";
import { monthKey, today } from "./lib/format";
import { InputPage } from "./pages/InputPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SummaryPage } from "./pages/SummaryPage";
import type { NewEntry, PageName } from "./types";

/** アドレスの末尾（#summary など）から、最初に開くページを決める */
function pageFromHash(): PageName {
  const h = location.hash.slice(1);
  return h === "summary" || h === "settings" ? h : "input";
}

export default function App() {
  const store = useEntries();
  const cats = useCategories();
  const cloud = useCloud(store.getEntries, store.replaceAll, cats.getItems, cats.replaceAll);
  const { schedule } = cloud;

  const [page, setPage] = useState<PageName>(pageFromHash);
  const [ym, setYm] = useState(() => monthKey(new Date())); // サマリーで表示中の月
  const [formDate, setFormDate] = useState(today); // 入力フォームの日付

  // 記録や項目を変えたら、少し待ってクラウドに同期する
  useEffect(() => {
    if (store.version + cats.version > 0) schedule();
  }, [store.version, cats.version, schedule]);

  const go = (p: PageName) => {
    setPage(p);
    history.replaceState(null, "", p === "input" ? location.pathname : "#" + p);
    window.scrollTo(0, 0);
  };

  const handleAdd = (entry: NewEntry) => {
    store.add(entry);
    setYm(entry.date.slice(0, 7)); // 追加した月を、サマリーで開く
  };

  const pickDate = (date: string) => {
    setFormDate(date);
    go("input");
  };

  return (
    <>
      <main>
        {page === "input" && (
          <InputPage
            entries={store.entries}
            categories={activeNames(cats.items)}
            payments={activePayments(cats.items)}
            date={formDate}
            onDateChange={setFormDate}
            onAdd={handleAdd}
            onDelete={store.remove}
            syncStatus={cloud.status}
          />
        )}
        {page === "summary" && (
          <SummaryPage
            entries={store.entries}
            ym={ym}
            onYmChange={setYm}
            onDelete={store.remove}
            onPickDate={pickDate}
          />
        )}
        {page === "settings" && <SettingsPage cloud={cloud} entries={store.entries} cats={cats} />}
      </main>
      <TabBar page={page} onChange={go} />
    </>
  );
}
