const { app } = require("@azure/functions");

// APIが公開されているかを確かめるだけの関数（Cosmos DB は使わない）
app.http("ping", {
  route: "ping",
  methods: ["GET"],
  authLevel: "anonymous",
  handler: async () => ({ jsonBody: { ok: true, cosmosSetting: !!process.env.COSMOS_CONNECTION } })
});
