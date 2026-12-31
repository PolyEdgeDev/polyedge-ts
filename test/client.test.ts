import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { PolyEdgeClient } from "../src/index";

test("REST methods send their path and only the query parameters that were set", async () => {
  const sent: string[] = [];
  const server = http.createServer((req, res) => {
    sent.push(req.url!);
    res.end("{}");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const c = new PolyEdgeClient({ apiKey: "key", apiBaseUrl: url, streamBaseUrl: url });
    await c.analytics.getLeaderboard();
    await c.analytics.getLeaderboard({ limit: 5, offset: 10, tag: "pop-culture", min_roi: -1.5, min_pnl: 0 });
    await c.analytics.getMarket("7", { include_orders: true });
    await c.analytics.getTraderMarketOrders("0xa", "7");
    await c.streams.getSessionHistory({ stream_id: "a b&c" });
    await c.account.getLedger();
  } finally {
    server.closeAllConnections();
    server.close();
  }
  assert.deepEqual(sent, [
    "/v2/analytics/leaderboard",
    "/v2/analytics/leaderboard?tag=pop-culture&limit=5&offset=10&min_roi=-1.5&min_pnl=0",
    "/v2/markets/7?include_orders=true",
    "/v2/traders/0xa/markets/7/orders",
    "/sessions/history?stream_id=a+b%26c",
    "/v2/user/ledger",
  ]);
});
