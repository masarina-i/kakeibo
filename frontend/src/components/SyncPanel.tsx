import type { CloudState } from "../hooks/useCloud";

/** クラウド同期（ログイン・今すぐ同期・ログアウト） */
export function SyncPanel({ cloud }: { cloud: CloudState }) {
  const { available, user, status, login, logout, sync } = cloud;

  return (
    <div className="card">
      <strong>クラウド同期</strong>
      {!available ? (
        <div className="note">
          ログインと同期は、Azure上で公開したアプリで使えます。この画面（手元のファイル）では、端末内だけに保存されます。
        </div>
      ) : user ? (
        <div className="stack">
          <div>
            ログイン中：<b>{user}</b>
          </div>
          <div className="btns">
            <button type="button" className="fill" onClick={() => void sync()}>
              今すぐ同期
            </button>
            <button type="button" onClick={logout}>
              ログアウト
            </button>
          </div>
        </div>
      ) : (
        <div className="stack">
          <div className="note">GitHubアカウントでログインすると、複数の端末で同じデータを使えます。</div>
          <div className="btns one">
            <button type="button" className="fill" onClick={login}>
              GitHubでログイン
            </button>
          </div>
        </div>
      )}
      <div className="note">{status}</div>
    </div>
  );
}
