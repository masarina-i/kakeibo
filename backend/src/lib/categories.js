// 項目マスタ（支出・収入の項目）の「形」の確認と、保存用／返却用の変換。
// ★ 項目に新しい情報（色など）を増やすときは、isValid / toDoc / fromDoc の3か所に足します。
//   （画面側は frontend/src/types.ts の CategoryItem にも足します）

/** 1回の送信で受け付ける、項目の最大件数 */
const MAX_ITEMS = 200;

/** 送られてきた項目が、正しい形かどうか */
function isValid(x) {
  return (
    !!x &&
    typeof x.id === "string" &&
    /^[A-Za-z0-9_-]{1,64}$/.test(x.id) && // Cosmos DB の id に使えない文字（/ \ ? #）を避ける
    ["income", "expense", "payment"].includes(x.type) &&
    typeof x.name === "string" &&
    x.name.trim().length >= 1 &&
    x.name.length <= 30 &&
    Number.isSafeInteger(x.order) &&
    Number.isSafeInteger(x.updated)
  );
}

/** 画面から来た項目 → Cosmos DB に保存する形（userId は、ログイン中のユーザー） */
function toDoc(userId, x) {
  return {
    id: x.id,
    userId,
    type: x.type,
    name: x.name.trim(),
    order: x.order,
    deleted: !!x.deleted,
    updated: x.updated,
  };
}

/** Cosmos DB の項目 → 画面に返す形（管理用の項目は除く） */
function fromDoc(r) {
  return { id: r.id, type: r.type, name: r.name, order: r.order, deleted: !!r.deleted, updated: r.updated };
}

module.exports = { MAX_ITEMS, isValid, toDoc, fromDoc };
