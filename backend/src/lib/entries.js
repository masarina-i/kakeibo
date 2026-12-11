// 記録の「形」の確認と、保存用／返却用の変換。
// ★ 記録に新しい項目を増やすときは、isValid / toDoc / fromDoc の3か所に足します。
//   （画面側は frontend/src/types.ts の Entry にも足します）

/** 1回の送信で受け付ける、記録の最大件数 */
const MAX_ITEMS = 500;

/** 送られてきた記録が、正しい形かどうか */
function isValid(x) {
  return (
    !!x &&
    Number.isSafeInteger(x.id) &&
    Number.isSafeInteger(x.updated) &&
    ["income", "expense"].includes(x.type) &&
    /^\d{4}-\d\d-\d\d$/.test(x.date) &&
    Number.isInteger(x.amount) &&
    x.amount > 0 &&
    x.amount < 1e10
  );
}

/** 画面から来た記録 → Cosmos DB に保存する形（userId は、ログイン中のユーザー） */
function toDoc(userId, x) {
  return {
    id: String(x.id), // Cosmos DB では id は文字列
    userId,
    type: x.type,
    date: x.date,
    amount: x.amount,
    category: String(x.category || "").slice(0, 30),
    paymentmethod: String(x.paymentmethod || "").slice(0, 30),
    memo: String(x.memo || "").slice(0, 100),
    deleted: !!x.deleted,
    updated: x.updated,
  };
}

/** Cosmos DB の記録 → 画面に返す形（管理用の項目は除く） */
function fromDoc(r) {
  return {
    id: Number(r.id),
    type: r.type,
    date: r.date,
    amount: r.amount,
    category: r.category,
    paymentmethod: r.paymentmethod || "",
    memo: r.memo,
    deleted: !!r.deleted,
    updated: r.updated,
  };
}

module.exports = { MAX_ITEMS, isValid, toDoc, fromDoc };
