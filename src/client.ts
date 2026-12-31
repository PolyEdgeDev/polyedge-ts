import { PolyEdgeStream, type StreamOptions } from "./stream";
import type * as Models from "./types";

export interface PolyEdgeClientOptions {
  /** API Key token for authentication */
  apiKey: string;
  /** Base URL for REST analytics & account gateway (default: https://api.polyedge.dev) */
  apiBaseUrl?: string;
  /** Base URL for SSE real-time streaming gateway (default: https://stream.polyedge.dev) */
  streamBaseUrl?: string;
}

/** Base requester helper shared by services */
export type Requester = <T>(baseUrl: string, endpoint: string, options?: RequestInit) => Promise<T>;

/** Query parameters of StreamsService.getActiveSessions */
export interface GetActiveSessionsParams {
  /** Optional Stream ID filter */
  stream_id?: string;
}

/** Query parameters of StreamsService.getSessionHistory */
export interface GetSessionHistoryParams {
  /** Optional Stream ID filter */
  stream_id?: string;
}

/** Query parameters of AnalyticsService.getDeposits */
export interface GetDepositsParams {
  /** Ethereum wallet addresses (comma-separated, max 100 addresses, case-insensitive, e.g. 0x...,0x...) */
  addresses?: string;
  /** Minimum total deposit amount in USD (e.g. 100 for $100) */
  min_amount?: number;
  /** Maximum total deposit amount in USD (e.g. 50000 for $50,000) */
  max_amount?: number;
  /** Earliest 60-day first deposit time (RFC3339) */
  first_deposit_min?: string;
  /** Latest 60-day first deposit time (RFC3339) */
  first_deposit_max?: string;
  /** Earliest last deposit time (RFC3339) */
  last_deposit_min?: string;
  /** Latest last deposit time (RFC3339) */
  last_deposit_max?: string;
  /** Earliest first trade time (RFC3339) */
  first_trade_min?: string;
  /** Latest first trade time (RFC3339) */
  first_trade_max?: string;
  /** Earliest last trade time (RFC3339) */
  last_trade_min?: string;
  /** Latest last trade time (RFC3339) */
  last_trade_max?: string;
  /** Sorting field (one of: total_deposit, deposit_count, first_deposit_at, last_deposit_at, first_trade_at, last_trade_at) */
  sort_by?: string;
  /** Sort order (one of: desc, asc) */
  order?: string;
  /** Number of records to return (1-200) */
  limit?: number;
  /** Pagination offset */
  offset?: number;
}

/** Query parameters of AnalyticsService.getLeaderboard */
export interface GetLeaderboardParams {
  /** Time window (1H, 4H, 1D, 3D, 7D, 30D) */
  time_frame?: string;
  /** Ranking metric (one of: pnl, roi, win_rate, market_count) */
  sort_by?: string;
  /** Market category tag slug (one of: all, sports, crypto, geopolitics, politics, finance, esports, pop-culture, tech, economy, weather, elections, tweets-markets, basketball, baseball, hockey, soccer, tennis, counter-strike-2, dota-2, league-of-legends, 5M, 15M) */
  tag?: string;
  /** Number of traders to return (1-100) */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
  /** Minimum win rate filter (0.0 - 100.0) */
  min_win_rate?: number;
  /** Maximum win rate filter (0.0 - 100.0) */
  max_win_rate?: number;
  /** Minimum ROI percentage filter */
  min_roi?: number;
  /** Maximum ROI percentage filter */
  max_roi?: number;
  /** Minimum realized PnL in whole USD (e.g. 100 for $100) */
  min_pnl?: number;
  /** Minimum resolved prediction markets traded */
  min_market_count?: number;
  /** Maximum resolved prediction markets traded */
  max_market_count?: number;
  /** Filter traders active within the last N hours */
  last_active_hours?: number;
}

/** Query parameters of AnalyticsService.getMarket */
export interface GetMarketParams {
  /** Include individual fill orders for top earners */
  include_orders?: boolean;
}

/** Query parameters of AnalyticsService.getTrader */
export interface GetTraderParams {
  /** Market category tag filter (e.g. sports, crypto, politics, all) */
  tag?: string;
  /** Optional series slug filter */
  series?: string;
}

/** Query parameters of AnalyticsService.getTraderHourlyStats */
export interface GetTraderHourlyStatsParams {
  /** Market category tag filter */
  tag?: string;
  /** Market series filter */
  series?: string;
}

/** Query parameters of AnalyticsService.getTraderMarkets */
export interface GetTraderMarketsParams {
  /** Page limit (1-100) */
  limit?: number;
  /** Pagination offset */
  offset?: number;
  /** Market category tag filter */
  tag?: string;
  /** Market series filter */
  series?: string;
  /** Filter by market resolution status: 'active', 'resolved', or 'all' (default: 'all') */
  status?: string;
  /** Include individual fill orders for each market */
  include_orders?: boolean;
}

/** Query parameters of AccountService.getTelemetry */
export interface GetTelemetryParams {
  /** Target date (YYYY-MM-DD), defaults to today */
  date?: string;
}

/** Streams Service: APIs for streams operations */
export class StreamsService {
  private readonly request: Requester;
  private readonly apiBaseUrl: string;
  private readonly streamBaseUrl: string;
  private readonly apiKey: string;

  constructor(request: Requester, apiBaseUrl: string, streamBaseUrl: string, apiKey: string) {
    this.request = request;
    this.apiBaseUrl = apiBaseUrl;
    this.streamBaseUrl = streamBaseUrl;
    this.apiKey = apiKey;
  }

  /**
   * Connect to real-time Server-Sent Events (SSE) order execution stream
   * @param streamId Target stream ID
   */
  public connect(streamId: string, options: Partial<StreamOptions> = {}): PolyEdgeStream {
    const s = new PolyEdgeStream(streamId, {
      apiKey: this.apiKey,
      streamBaseUrl: this.streamBaseUrl,
      ...options,
    });
    queueMicrotask(() => s.connect());
    return s;
  }

  /**
   * List User Streams
   * Returns custom and managed real-time streams provisioned by the user
   * @returns Models.UserStreamsResponse
   */
  public async list(): Promise<Models.UserStreamsResponse> {
    return this.request<Models.UserStreamsResponse>(this.streamBaseUrl, `/streams`, { method: 'GET' });
  }

  /**
   * Create Filtered Order Stream
   * Provisions a new custom real-time stream subject to account quotas (max_streams, max_naked_streams, max_filter_addrs, max_filter_tags, max_filter_series)
   * @param req Request payload
   * @returns Models.UserStreamResponse
   */
  public async create(req: Models.UserCreateStreamRequest): Promise<Models.UserStreamResponse> {
    return this.request<Models.UserStreamResponse>(this.streamBaseUrl, `/streams`, { method: 'POST', body: JSON.stringify(req) });
  }

  /**
   * Delete Stream
   * Permanently removes a stream and gracefully disconnects all connected listener sessions
   * @param id Stream ID
   * @returns Models.DeleteStreamResponse
   */
  public async delete(id: string): Promise<Models.DeleteStreamResponse> {
    return this.request<Models.DeleteStreamResponse>(this.streamBaseUrl, `/streams/${id}`, { method: 'DELETE' });
  }

  /**
   * Update Stream Metadata
   * Updates operational attributes of the stream, such as nickname or enabled/disabled status
   * @param id Stream ID
   * @param req Request payload
   * @returns Models.UserStreamResponse
   */
  public async updateMetadata(id: string, req: Models.UserUpdateStreamMetadataRequest): Promise<Models.UserStreamResponse> {
    return this.request<Models.UserStreamResponse>(this.streamBaseUrl, `/streams/${id}/meta`, { method: 'PUT', body: JSON.stringify(req) });
  }

  /**
   * Update Stream Filter Subscription
   * Dynamically mutates monitored wallet addresses, market tags, or series slugs without disconnecting SSE clients
   * @param id Stream ID
   * @param req Request payload
   * @returns Models.UserStreamResponse
   */
  public async updateSubscription(id: string, req: Models.UpdateSubscriptionRequest): Promise<Models.UserStreamResponse> {
    return this.request<Models.UserStreamResponse>(this.streamBaseUrl, `/streams/${id}/subscription`, { method: 'PUT', body: JSON.stringify(req) });
  }

  /**
   * List All User Active Sessions
   * Returns all currently connected active SSE listener sessions across all streams owned by the user
   * @param params Optional query parameters
   * @returns Models.UserActiveSessionsResponse
   */
  public async getActiveSessions(params: GetActiveSessionsParams = {}): Promise<Models.UserActiveSessionsResponse> {
    const query = new URLSearchParams();
    if (params.stream_id !== undefined) query.set('stream_id', String(params.stream_id));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.UserActiveSessionsResponse>(this.streamBaseUrl, `/sessions${qs}`, { method: 'GET' });
  }

  /**
   * Disconnect User Stream Connection
   * Terminates an active SSE stream connection owned by the authenticated user using conn_id
   * @param id Connection ID (conn_...)
   * @returns Models.UserDisconnectSessionResponse
   */
  public async disconnectSession(id: string): Promise<Models.UserDisconnectSessionResponse> {
    return this.request<Models.UserDisconnectSessionResponse>(this.streamBaseUrl, `/sessions/${id}`, { method: 'DELETE' });
  }

  /**
   * List User Stream Session History
   * Returns historical SSE connection logs (duration, pushed transaction count, disconnect reasons) for the authenticated user, up to 100 records
   * @param params Optional query parameters
   * @returns Models.UserSessionHistoryResponse
   */
  public async getSessionHistory(params: GetSessionHistoryParams = {}): Promise<Models.UserSessionHistoryResponse> {
    const query = new URLSearchParams();
    if (params.stream_id !== undefined) query.set('stream_id', String(params.stream_id));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.UserSessionHistoryResponse>(this.streamBaseUrl, `/sessions/history${qs}`, { method: 'GET' });
  }

}

/** Analytics Service: APIs for analytics operations */
export class AnalyticsService {
  private readonly request: Requester;
  private readonly apiBaseUrl: string;
  private readonly streamBaseUrl: string;
  private readonly apiKey: string;

  constructor(request: Requester, apiBaseUrl: string, streamBaseUrl: string, apiKey: string) {
    this.request = request;
    this.apiBaseUrl = apiBaseUrl;
    this.streamBaseUrl = streamBaseUrl;
    this.apiKey = apiKey;
  }

  /**
   * 60-Day Trader Deposit Analytics
   * Returns 60-day aggregated deposit summaries for trader addresses with cumulative deposits >= 100 pUSD.
   * Requires an Individual plan subscription or higher.
   * @param params Optional query parameters
   * @returns Models.DepositQueryResult
   */
  public async getDeposits(params: GetDepositsParams = {}): Promise<Models.DepositQueryResult> {
    const query = new URLSearchParams();
    if (params.addresses !== undefined) query.set('addresses', String(params.addresses));
    if (params.min_amount !== undefined) query.set('min_amount', String(params.min_amount));
    if (params.max_amount !== undefined) query.set('max_amount', String(params.max_amount));
    if (params.first_deposit_min !== undefined) query.set('first_deposit_min', String(params.first_deposit_min));
    if (params.first_deposit_max !== undefined) query.set('first_deposit_max', String(params.first_deposit_max));
    if (params.last_deposit_min !== undefined) query.set('last_deposit_min', String(params.last_deposit_min));
    if (params.last_deposit_max !== undefined) query.set('last_deposit_max', String(params.last_deposit_max));
    if (params.first_trade_min !== undefined) query.set('first_trade_min', String(params.first_trade_min));
    if (params.first_trade_max !== undefined) query.set('first_trade_max', String(params.first_trade_max));
    if (params.last_trade_min !== undefined) query.set('last_trade_min', String(params.last_trade_min));
    if (params.last_trade_max !== undefined) query.set('last_trade_max', String(params.last_trade_max));
    if (params.sort_by !== undefined) query.set('sort_by', String(params.sort_by));
    if (params.order !== undefined) query.set('order', String(params.order));
    if (params.limit !== undefined) query.set('limit', String(params.limit));
    if (params.offset !== undefined) query.set('offset', String(params.offset));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.DepositQueryResult>(this.apiBaseUrl, `/v2/analytics/deposits${qs}`, { method: 'GET' });
  }

  /**
   * Top Traders PnL Leaderboard
   * Queries ranked traders across timeframes (1H, 4H, 1D, 3D, 7D, 30D) with optional filters
   * @param params Optional query parameters
   * @returns Models.LeaderboardResponse
   */
  public async getLeaderboard(params: GetLeaderboardParams = {}): Promise<Models.LeaderboardResponse> {
    const query = new URLSearchParams();
    if (params.time_frame !== undefined) query.set('time_frame', String(params.time_frame));
    if (params.sort_by !== undefined) query.set('sort_by', String(params.sort_by));
    if (params.tag !== undefined) query.set('tag', String(params.tag));
    if (params.limit !== undefined) query.set('limit', String(params.limit));
    if (params.offset !== undefined) query.set('offset', String(params.offset));
    if (params.min_win_rate !== undefined) query.set('min_win_rate', String(params.min_win_rate));
    if (params.max_win_rate !== undefined) query.set('max_win_rate', String(params.max_win_rate));
    if (params.min_roi !== undefined) query.set('min_roi', String(params.min_roi));
    if (params.max_roi !== undefined) query.set('max_roi', String(params.max_roi));
    if (params.min_pnl !== undefined) query.set('min_pnl', String(params.min_pnl));
    if (params.min_market_count !== undefined) query.set('min_market_count', String(params.min_market_count));
    if (params.max_market_count !== undefined) query.set('max_market_count', String(params.max_market_count));
    if (params.last_active_hours !== undefined) query.set('last_active_hours', String(params.last_active_hours));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.LeaderboardResponse>(this.apiBaseUrl, `/v2/analytics/leaderboard${qs}`, { method: 'GET' });
  }

  /**
   * Get Prediction Market Detail
   * Fetches standardized market metadata matching exporter format, total volume, distributed PnL, trader counts, and top 20 winners with execution orders (supports lookup by numeric ID, condition ID, or market slug)
   * @param id Polymarket market numeric ID, condition ID (0x...), or URL slug
   * @param params Optional query parameters
   * @returns Models.MarketDetailResponse
   */
  public async getMarket(id: string, params: GetMarketParams = {}): Promise<Models.MarketDetailResponse> {
    const query = new URLSearchParams();
    if (params.include_orders !== undefined) query.set('include_orders', String(params.include_orders));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.MarketDetailResponse>(this.apiBaseUrl, `/v2/markets/${id}${qs}`, { method: 'GET' });
  }

  /**
   * Get Trader Intelligence Profile
   * Fetches trader identity dossier, pUSD balance, taker tier, and top category tag breakdowns
   * @param address EVM address (0x...)
   * @param params Optional query parameters
   * @returns Models.TraderProfileResponse
   */
  public async getTrader(address: string, params: GetTraderParams = {}): Promise<Models.TraderProfileResponse> {
    const query = new URLSearchParams();
    if (params.tag !== undefined) query.set('tag', String(params.tag));
    if (params.series !== undefined) query.set('series', String(params.series));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.TraderProfileResponse>(this.apiBaseUrl, `/v2/traders/${address}${qs}`, { method: 'GET' });
  }

  /**
   * Get Hourly PnL Equity Curve
   * Provides 1-hour bucketed historical equity changes, trading volumes, cost basis, fees, and win counts
   * @param address EVM address (0x...)
   * @param params Optional query parameters
   * @returns Models.TraderHourlyStatsResponse
   */
  public async getTraderHourlyStats(address: string, params: GetTraderHourlyStatsParams = {}): Promise<Models.TraderHourlyStatsResponse> {
    const query = new URLSearchParams();
    if (params.tag !== undefined) query.set('tag', String(params.tag));
    if (params.series !== undefined) query.set('series', String(params.series));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.TraderHourlyStatsResponse>(this.apiBaseUrl, `/v2/traders/${address}/hourly_stats${qs}`, { method: 'GET' });
  }

  /**
   * Get Trader Market Participation History
   * Queries resolved and active prediction market positions, PnL per market, and execution records
   * @param address EVM address (0x...)
   * @param params Optional query parameters
   * @returns Models.TraderHistoryResponse
   */
  public async getTraderMarkets(address: string, params: GetTraderMarketsParams = {}): Promise<Models.TraderHistoryResponse> {
    const query = new URLSearchParams();
    if (params.limit !== undefined) query.set('limit', String(params.limit));
    if (params.offset !== undefined) query.set('offset', String(params.offset));
    if (params.tag !== undefined) query.set('tag', String(params.tag));
    if (params.series !== undefined) query.set('series', String(params.series));
    if (params.status !== undefined) query.set('status', String(params.status));
    if (params.include_orders !== undefined) query.set('include_orders', String(params.include_orders));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.TraderHistoryResponse>(this.apiBaseUrl, `/v2/traders/${address}/markets${qs}`, { method: 'GET' });
  }

  /**
   * Get Trader Orders in Market
   * Returns chronological compacted order fills (execution time, outcome, side, shares, USDC value, taker flag, and fee) executed by a trader in a specific prediction market
   * @param address EVM address (0x...)
   * @param id Polymarket numeric market ID
   * @returns Models.UserOrdersResponse
   */
  public async getTraderMarketOrders(address: string, id: string): Promise<Models.UserOrdersResponse> {
    return this.request<Models.UserOrdersResponse>(this.apiBaseUrl, `/v2/traders/${address}/markets/${id}/orders`, { method: 'GET' });
  }

}

/** Account Service: APIs for account operations */
export class AccountService {
  private readonly request: Requester;
  private readonly apiBaseUrl: string;
  private readonly streamBaseUrl: string;
  private readonly apiKey: string;

  constructor(request: Requester, apiBaseUrl: string, streamBaseUrl: string, apiKey: string) {
    this.request = request;
    this.apiBaseUrl = apiBaseUrl;
    this.streamBaseUrl = streamBaseUrl;
    this.apiKey = apiKey;
  }

  /**
   * Get Current Profile
   * Returns user identity, subscription tier, expiration, and deposit balance
   * @returns Models.UserProfile
   */
  public async getProfile(): Promise<Models.UserProfile> {
    return this.request<Models.UserProfile>(this.apiBaseUrl, `/v2/user/me`, { method: 'GET' });
  }

  /**
   * List API Keys
   * Returns all API keys owned by the user
   * @returns Models.UserKeysResponse
   */
  public async listKeys(): Promise<Models.UserKeysResponse> {
    return this.request<Models.UserKeysResponse>(this.apiBaseUrl, `/v2/user/keys`, { method: 'GET' });
  }

  /**
   * Create API Key
   * Generates a new secure "polyedge-v2-" API key subject to account tier key limits
   * @param req Request payload
   * @returns Models.UserAPIKey
   */
  public async createKey(req: Models.CreateAPIKeyRequest): Promise<Models.UserAPIKey> {
    return this.request<Models.UserAPIKey>(this.apiBaseUrl, `/v2/user/keys`, { method: 'POST', body: JSON.stringify(req) });
  }

  /**
   * Update API Key
   * Updates attributes of an existing API key, such as name or active/disabled status
   * @param key API Key string (polyedge-v2-...)
   * @param req Request payload
   * @returns Models.UserAPIKey
   */
  public async updateKey(key: string, req: Models.UserUpdateKeyRequest): Promise<Models.UserAPIKey> {
    return this.request<Models.UserAPIKey>(this.apiBaseUrl, `/v2/user/keys/${key}`, { method: 'PATCH', body: JSON.stringify(req) });
  }

  /**
   * Revoke API Key
   * Permanently disables and deletes an API key
   * @param key API Key string (polyedge-v2-...)
   * @returns Models.DeleteKeyResponse
   */
  public async deleteKey(key: string): Promise<Models.DeleteKeyResponse> {
    return this.request<Models.DeleteKeyResponse>(this.apiBaseUrl, `/v2/user/keys/${key}`, { method: 'DELETE' });
  }

  /**
   * List User Balance Ledger
   * Returns unified financial audit trail (deposits, subscription payments, administrative adjustments)
   * @returns Models.UserLedgerResponse
   */
  public async getLedger(): Promise<Models.UserLedgerResponse> {
    return this.request<Models.UserLedgerResponse>(this.apiBaseUrl, `/v2/user/ledger`, { method: 'GET' });
  }

  /**
   * Get Account Telemetry & Limits
   * Returns quota consumption, daily QPS telemetry, and request count breakdown
   * @param params Optional query parameters
   * @returns Models.UserTelemetryResponse
   */
  public async getTelemetry(params: GetTelemetryParams = {}): Promise<Models.UserTelemetryResponse> {
    const query = new URLSearchParams();
    if (params.date !== undefined) query.set('date', String(params.date));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<Models.UserTelemetryResponse>(this.apiBaseUrl, `/v2/user/telemetry${qs}`, { method: 'GET' });
  }

}

/** Subscription Service: APIs for subscription operations */
export class SubscriptionService {
  private readonly request: Requester;
  private readonly apiBaseUrl: string;
  private readonly streamBaseUrl: string;
  private readonly apiKey: string;

  constructor(request: Requester, apiBaseUrl: string, streamBaseUrl: string, apiKey: string) {
    this.request = request;
    this.apiBaseUrl = apiBaseUrl;
    this.streamBaseUrl = streamBaseUrl;
    this.apiKey = apiKey;
  }

  /**
   * List Public Tiers Catalog
   * Returns tiers (Free, Starter, Pro, Growth) with monthly/quarterly/yearly pricing in micro-USD and stream limits
   * @returns Models.Tier[]
   */
  public async listTiers(): Promise<Models.Tier[]> {
    return this.request<Models.Tier[]>(this.apiBaseUrl, `/v2/tiers`, { method: 'GET' });
  }

  /**
   * Get Subscription Quote
   * Calculates cost, prorated credit from active plan, and discount without committing purchase
   * @param req Request payload
   * @returns Models.QuoteSubscriptionResponse
   */
  public async getQuote(req: Models.QuoteSubscriptionRequest): Promise<Models.QuoteSubscriptionResponse> {
    return this.request<Models.QuoteSubscriptionResponse>(this.apiBaseUrl, `/v2/user/subscribe/quote`, { method: 'POST', body: JSON.stringify(req) });
  }

  /**
   * Purchase / Upgrade Tier Subscription
   * Deducts USDC balance to activate or extend a tier plan for monthly, quarterly, or yearly duration
   * @param req Request payload
   * @returns Models.SubscribeResponse
   */
  public async subscribe(req: Models.SubscribeRequest): Promise<Models.SubscribeResponse> {
    return this.request<Models.SubscribeResponse>(this.apiBaseUrl, `/v2/user/subscribe`, { method: 'POST', body: JSON.stringify(req) });
  }

  /**
   * Validate Promo Code
   * Validates promo code eligibility, expiration, and calculates the resulting discount
   * @param req Request payload
   * @returns Models.ValidatePromoCodeResponse
   */
  public async validatePromoCode(req: Models.ValidatePromoCodeRequest): Promise<Models.ValidatePromoCodeResponse> {
    return this.request<Models.ValidatePromoCodeResponse>(this.apiBaseUrl, `/v2/user/promo-codes/validate`, { method: 'POST', body: JSON.stringify(req) });
  }

}

/**
 * PolyEdge API Client
 * Provides namespaced access to Streams, Analytics, Account, and Subscription services.
 */
export class PolyEdgeClient {
  private readonly apiKey: string;
  private readonly apiBaseUrl: string;
  private readonly streamBaseUrl: string;

  /** Streams Service: Real-time SSE trade streaming & filters */
  public readonly streams: StreamsService;
  /** Analytics Service: Leaderboard, trader intelligence, markets */
  public readonly analytics: AnalyticsService;
  /** Account Service: Profile, keys, ledger, telemetry */
  public readonly account: AccountService;
  /** Subscription Service: Plan tiers, quotes, checkout */
  public readonly subscription: SubscriptionService;

  constructor(options: PolyEdgeClientOptions) {
    if (!options.apiKey) throw new Error("PolyEdgeClient: apiKey is required");
    this.apiKey = options.apiKey;
    this.apiBaseUrl = (options.apiBaseUrl || "https://api.polyedge.dev").replace(/\/+$/, "");
    this.streamBaseUrl = (options.streamBaseUrl || "https://stream.polyedge.dev").replace(/\/+$/, "");

    const req = this.request.bind(this);
    this.streams = new StreamsService(req, this.apiBaseUrl, this.streamBaseUrl, this.apiKey);
    this.analytics = new AnalyticsService(req, this.apiBaseUrl, this.streamBaseUrl, this.apiKey);
    this.account = new AccountService(req, this.apiBaseUrl, this.streamBaseUrl, this.apiKey);
    this.subscription = new SubscriptionService(req, this.apiBaseUrl, this.streamBaseUrl, this.apiKey);
  }

  private async request<T>(baseUrl: string, endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${baseUrl}${endpoint}`;
    const headers = {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-PolyEdge-Key": this.apiKey,
      ...(options.headers as Record<string, string>),
    };
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`PolyEdge API Error [${res.status}]: ${body}`);
    }
    return res.json() as Promise<T>;
  }

  /** Direct helper to create SSE order stream */
  public stream(streamId: string, options: Partial<StreamOptions> = {}): PolyEdgeStream {
    return this.streams.connect(streamId, options);
  }
}