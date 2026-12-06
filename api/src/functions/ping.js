const { app } = require("@azure/functions");

// APIが公開されているかと、COSMOS_CONNECTION の「形」だけを確かめる関数
// （キーなどの秘密は返さない。長さ・先頭16文字・末尾1文字など、形の情報だけ）
app.http("ping", {
  route: "ping",
  methods: ["GET"],
  authLevel: "anonymous",
  handler: async () => {
    const v = process.env.COSMOS_CONNECTION;
    return { jsonBody: {
      ok: true,
      cosmosSetting: !!v,
      shape: v ? {
        length: v.length,
        head: v.slice(0, 16),
        lastChar: v.slice(-1),
        semicolons: (v.match(/;/g) || []).length,
        hasAccountKey: v.includes("AccountKey="),
        hasQuote: /["']/.test(v),
        hasWhitespace: /\s/.test(v),
        hasEndpointHost: /AccountEndpoint=https:\/\/[^;\/]+\.documents\.azure\.com/.test(v)
      } : null
    } };
  }
});
