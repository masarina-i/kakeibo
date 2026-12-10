import { monthLabel, shiftMonth } from "../lib/format";

type Props = { ym: string; onChange: (ym: string) => void };

/** 「‹ 2026年12月 ›」の月の切り替え */
export function MonthSwitcher({ ym, onChange }: Props) {
  return (
    <div className="month">
      <button aria-label="前の月" onClick={() => onChange(shiftMonth(ym, -1))}>
        ‹
      </button>
      <strong>{monthLabel(ym)}</strong>
      <button aria-label="次の月" onClick={() => onChange(shiftMonth(ym, 1))}>
        ›
      </button>
    </div>
  );
}
