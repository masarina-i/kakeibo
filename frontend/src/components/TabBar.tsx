import type { PageName } from "../types";

// ★ 下のタブの名前や並び順は、ここで変えられます。
const TABS: { page: PageName; icon: string; label: string }[] = [
  { page: "input", icon: "✏️", label: "入力" },
  { page: "summary", icon: "📊", label: "サマリー" },
  { page: "settings", icon: "⚙️", label: "設定" },
];

type Props = { page: PageName; onChange: (page: PageName) => void };

export function TabBar({ page, onChange }: Props) {
  return (
    <nav className="tabbar" aria-label="ページ切り替え">
      {TABS.map((t) => (
        <button key={t.page} className={t.page === page ? "on" : ""} onClick={() => onChange(t.page)}>
          <span className="ic">{t.icon}</span>
          {t.label}
        </button>
      ))}
    </nav>
  );
}
