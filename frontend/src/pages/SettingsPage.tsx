import { SyncPanel } from "../components/SyncPanel";
import { ThemePicker } from "../components/ThemePicker";
import type { CloudState } from "../hooks/useCloud";
import { downloadCsv } from "../lib/csv";
import type { Entry } from "../types";

type Props = { cloud: CloudState; entries: Entry[] };

/** 設定ページ：クラウド同期と、CSVの書き出し */
export function SettingsPage({ cloud, entries }: Props) {
  return (
    <section>
      <h1>設定</h1>
      <SyncPanel cloud={cloud} />
      <ThemePicker />
      <div className="card">
        <strong>データの書き出し</strong>
        <div className="note">すべての記録を、表計算ソフトで開けるCSVファイルにします。</div>
        <div className="btns one" style={{ marginTop: 10 }}>
          <button type="button" onClick={() => downloadCsv(entries)}>
            CSVで書き出す
          </button>
        </div>
      </div>
    </section>
  );
}
