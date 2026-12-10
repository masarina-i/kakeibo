// API:  GET /api/entries  … 自分の記録をすべて返す
//       POST /api/entries … 記録を保存する（{ items: [...] }）

const { app } = require("@azure/functions");
const { currentUser, isAllowed } = require("../lib/auth");
const { listByUser, upsertMany } = require("../lib/db");
const { MAX_ITEMS, isValid, toDoc, fromDoc } = require("../lib/entries");

app.http("entries", {
  route: "entries",
  methods: ["GET", "POST"],
  authLevel: "anonymous", // ログインの確認は Static Web Apps 側（frontend/staticwebapp.config.json）と、下の currentUser で行う
  handler: async (req, context) => {
    const user = currentUser(req);
    if (!user) return { status: 401, jsonBody: { error: "unauthorized" } };
    if (!isAllowed(user)) return { status: 403, jsonBody: { error: "forbidden" } };

    try {
      if (req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        const docs = (body.items || []).filter(isValid).slice(0, MAX_ITEMS).map((x) => toDoc(user.id, x));
        await upsertMany(docs);
        return { jsonBody: { saved: docs.length } };
      }
      const docs = await listByUser(user.id);
      return { jsonBody: { items: docs.map(fromDoc) } };
    } catch (e) {
      context.error(e);
      // 原因を調べやすいよう、エラーの種類と文章の先頭を返す（ログインして許可されたユーザーにだけ見える）
      const detail = `${e.code || e.name || "Error"}: ${String(e.message || "").replace(/\s+/g, " ").slice(0, 300)}`;
      return { status: 500, jsonBody: { error: e.hint || "server", detail } };
    }
  },
});
