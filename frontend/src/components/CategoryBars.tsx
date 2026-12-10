import { yen } from "../lib/format";

type Props = { data: [string, number][]; total: number };

/** カテゴリ別の支出を、横棒で表示する */
export function CategoryBars({ data, total }: Props) {
  return (
    <div>
      {data.map(([name, value]) => (
        <div key={name} className="bar">
          <span className="t">{name}</span>
          <span className="b">
            <i style={{ width: `${(value / total) * 100}%` }} />
          </span>
          <span className="v">{yen(value)}</span>
        </div>
      ))}
    </div>
  );
}
