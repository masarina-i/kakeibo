# 家計簿

iPhoneのホーム画面で使う家計簿アプリ（PWA）。Azure Static Web Apps の無料プランで動きます。

```
frontend/   画面（Vite + React + TypeScript）
backend/    データを保存するAPI（Azure Functions、Node.js）
.github/    GitHubに送ると自動で公開する設定
```

## 変えたいとき、どこを直すか

| 変えたいこと | 場所 |
|---|---|
| カテゴリ（項目）、最近の入力の件数 | `frontend/src/config.ts` |
| 色 | `frontend/src/styles.css` の先頭 |
| 下のタブの名前・並び順 | `frontend/src/components/TabBar.tsx` |
| 入力フォーム | `frontend/src/components/EntryForm.tsx` |
| 入力／サマリー／設定の各ページ | `frontend/src/pages/` |
| 集計（合計・カテゴリ別・日別） | `frontend/src/lib/summary.ts` |
| 記録に新しい項目を足す | `frontend/src/types.ts` と `backend/src/lib/entries.js` |

記録に項目を足すときは、画面（`types.ts`）と、保存側（`entries.js` の `isValid` / `toDoc` / `fromDoc`）の両方に足してください。保存側に足さないと、クラウドに保存されません。

## 公開のしかた

```
git add -A
git commit -m "変えた内容のメモ"
git push
```

2〜3分で、公開されたアプリに反映されます。

## 手元で画面を確かめる（任意）

Node.js を入れたMacで、次を実行します。ログインと同期は、公開された画面でだけ使えます。

```
cd frontend
npm install
npm run dev
```

型の間違いを調べるには、`npm run typecheck` を実行します。

## Azureでの設定（すでに設定済みのもの）

Static Web Apps の「環境変数」に、次の2つを入れてあります。

- `COSMOS_CONNECTION` : Cosmos DB の「主キー接続文字列」
- `ALLOWED_USERS` : 使ってよいGitHubユーザー名（カンマ区切り）
