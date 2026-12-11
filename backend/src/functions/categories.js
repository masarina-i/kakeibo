// API:  GET /api/categories  … 自分の項目マスタを、すべて返す
//       POST /api/categories … 項目を保存する（{ items: [...] }）

const { app } = require("@azure/functions");
const { currentUser, isAllowed } = require("../lib/auth");
const { CATEGORIES, listByUser, upsertMany } = require("../lib/db");
const { MAX_ITEMS, isValid, toDoc, fromDoc } = require("../lib/categories");

app.http("categories", {
  route: "categories",
  methods: ["GET", "POST"],
  authLevel: "anonymous", // ログインの確認は Static Web Apps 側と、下の currentUser で行う
  handler: async (req, context) => {
    const user = currentUser(req);
    if (!user) return { status: 401, jsonBody: { error: "unauthorized" } };
    if (!isAllowed(user)) return { status: 403, jsonBody: { error: "forbidden" } };

    try {
      if (req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        const docs = (body.items || []).filter(isValid).slice(0, MAX_ITEMS).map((x) => toDoc(user.id, x));
        await upsertMany(docs, CATEGORIES);
        return { jsonBody: { saved: docs.length } };
      }
      const docs = await listByUser(user.id, CATEGORIES);
      return { jsonBody: { items: docs.map(fromDoc) } };
    } catch (e) {
      context.error(e);
      const detail = `${e.code || e.name || "Error"}: ${String(e.message || "").replace(/\s+/g, " ").slice(0, 300)}`;
      return { status: 500, jsonBody: { error: e.hint || "server", detail } };
    }
  },
});
