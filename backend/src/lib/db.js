// Cosmos DB（データベース）との接続。

const { CosmosClient } = require("@azure/cosmos");

const DATABASE_ID = "kakeibo";
// コンテナー（Cosmos DB の「テーブル」にあたるもの）。どちらも、パーティションキーは /userId
const ENTRIES = "entries"; // 記録
const CATEGORIES = "categories"; // 項目マスタ

/**
 * 環境変数 COSMOS_CONNECTION（Cosmos DB の「主キー接続文字列」）から、接続先とキーを取り出す。
 * ライブラリの解析に頼らず自分で取り出すので、空白・改行・引用符が混ざっていても読める。
 */
function cosmosOptions() {
  const raw = String(process.env.COSMOS_CONNECTION || "")
    .trim()
    .replace(/^["'\s]+|["'\s]+$/g, "");
  if (!raw) return { hint: "no-connection" };
  const m = raw.match(/AccountEndpoint\s*=\s*([^;\s]+)\s*;\s*AccountKey\s*=\s*([^;\s]+)/i);
  return m ? { endpoint: m[1], key: m[2] } : { hint: "bad-connection" };
}

// 読み込み時に失敗して関数ごと消えないよう、接続は最初に使うときに作る
let client;
const ready = new Map(); // コンテナー名 → 準備ができたコンテナー

/** データを入れる「コンテナー」を返す（なければ作る） */
function getContainer(containerId) {
  if (!ready.has(containerId)) {
    ready.set(containerId, (async () => {
      const o = cosmosOptions();
      if (o.hint) throw Object.assign(new Error("COSMOS_CONNECTION: " + o.hint), { hint: o.hint });
      client = client || new CosmosClient({ endpoint: o.endpoint, key: o.key });
      const { database } = await client.databases.createIfNotExists({ id: DATABASE_ID });
      const { container } = await database.containers.createIfNotExists({
        id: containerId,
        partitionKey: { paths: ["/userId"] },
      });
      return container;
    })().catch((e) => {
      ready.delete(containerId);
      client = null;
      throw e;
    }));
  }
  return ready.get(containerId);
}

/** そのユーザーのデータを、すべて取得する */
async function listByUser(userId, containerId = ENTRIES) {
  const container = await getContainer(containerId);
  const { resources } = await container.items
    .query({ query: "SELECT * FROM c WHERE c.userId = @u", parameters: [{ name: "@u", value: userId }] }, { partitionKey: userId })
    .fetchAll();
  return resources;
}

/** データを保存する（同じ id があれば上書き）。10件ずつ並べて送る */
async function upsertMany(docs, containerId = ENTRIES) {
  const container = await getContainer(containerId);
  for (let i = 0; i < docs.length; i += 10) {
    await Promise.all(docs.slice(i, i + 10).map((d) => container.items.upsert(d)));
  }
}

module.exports = { ENTRIES, CATEGORIES, listByUser, upsertMany };
