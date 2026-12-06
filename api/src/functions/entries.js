const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");

// Static Web Apps の「環境変数」に COSMOS_CONNECTION（Cosmos DB の接続文字列）を設定する
// ライブラリの文字列解析に頼らず、接続先とキーを自分で取り出す（空白・改行・引用符が混ざっても読める）
function cosmosOptions() {
  const raw = String(process.env.COSMOS_CONNECTION || "").trim().replace(/^["'\s]+|["'\s]+$/g, "");
  if (!raw) return { hint: "no-connection" };
  const m = raw.match(/AccountEndpoint\s*=\s*([^;\s]+)\s*;\s*AccountKey\s*=\s*([^;\s]+)/i);
  return m ? { endpoint: m[1], key: m[2] } : { hint: "bad-connection" };
}

// 読み込み時に失敗して関数ごと消えないよう、接続は最初に使うときに作る
let client, ready;
const getContainer = () => ready || (ready = (async () => {
  const o = cosmosOptions();
  if (o.hint) throw Object.assign(new Error("COSMOS_CONNECTION: " + o.hint), { hint: o.hint });
  client = client || new CosmosClient({ endpoint: o.endpoint, key: o.key });
  const { database } = await client.databases.createIfNotExists({ id: "kakeibo" });
  const { container } = await database.containers.createIfNotExists({
    id: "entries", partitionKey: { paths: ["/userId"] }
  });
  return container;
})().catch(e => { ready = null; client = null; throw e; }));

// SWA がログインを確認したうえで付ける x-ms-client-principal から、ユーザーを取り出す
function who(req) {
  const h = req.headers.get("x-ms-client-principal");
  if (!h) return null;
  try {
    const p = JSON.parse(Buffer.from(h, "base64").toString("utf8"));
    return p.userId ? { id: p.userId, name: String(p.userDetails || "") } : null;
  } catch { return null; }
}

// 許可するGitHubユーザー名（カンマ区切り）。未設定なら、ログインできる人は全員使える
function allowed(u) {
  const list = (process.env.ALLOWED_USERS || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  return !list.length || list.includes(u.name.toLowerCase());
}

const ok = x => x && Number.isSafeInteger(x.id) && Number.isSafeInteger(x.updated)
  && ["income", "expense"].includes(x.type) && /^\d{4}-\d\d-\d\d$/.test(x.date)
  && Number.isInteger(x.amount) && x.amount > 0 && x.amount < 1e10;

app.http("entries", {
  route: "entries",
  methods: ["GET", "POST"],
  authLevel: "anonymous", // ログイン確認は Static Web Apps 側（staticwebapp.config.json）で行う
  handler: async (req, context) => {
    const u = who(req);
    if (!u) return { status: 401, jsonBody: { error: "unauthorized" } };
    if (!allowed(u)) return { status: 403, jsonBody: { error: "forbidden" } };
    try {
      const c = await getContainer();
      if (req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        const items = (body.items || []).filter(ok).slice(0, 500).map(x => ({
          id: String(x.id), userId: u.id, type: x.type, date: x.date, amount: x.amount,
          category: String(x.category || "").slice(0, 30), memo: String(x.memo || "").slice(0, 100),
          deleted: !!x.deleted, updated: x.updated
        }));
        for (let i = 0; i < items.length; i += 10)
          await Promise.all(items.slice(i, i + 10).map(it => c.items.upsert(it)));
        return { jsonBody: { saved: items.length } };
      }
      const { resources } = await c.items
        .query({ query: "SELECT * FROM c WHERE c.userId = @u", parameters: [{ name: "@u", value: u.id }] },
               { partitionKey: u.id })
        .fetchAll();
      return { jsonBody: { items: resources.map(r => ({
        id: Number(r.id), type: r.type, date: r.date, amount: r.amount, category: r.category,
        memo: r.memo, deleted: !!r.deleted, updated: r.updated })) } };
    } catch (e) {
      context.error(e);
      // 原因を調べやすいよう、エラーの種類と文章の先頭を返す（ログインして許可されたユーザーにだけ見える）
      const detail = `${e.code || e.name || "Error"}: ${String(e.message || "").replace(/\s+/g, " ").slice(0, 300)}`;
      return { status: 500, jsonBody: { error: e.hint || "server", detail } };
    }
  }
});
