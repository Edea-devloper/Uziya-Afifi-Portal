import { PnPClientStorage } from "@pnp/core";

/**
 * Generic cache envelope structure
 */
export type CacheEnv<T> = {
  items(items: any): unknown;
  version: number;
  siteUrl?: string;
  webId?: string;
  resourceId: string;
  updatedUtc: string;
  sentinel?: string;
  value: T;
};

/**
 * Delta notification when cache updates
 */
export type CacheDelta<T> = {
  items: any; 
  nextEnv: CacheEnv<T> | null;
};

/**
 * Options for cache behavior
 */
export interface CacheOptions {
  ttlMinutes?: number;        // How long before cache is considered stale (default: 5)
  ttlDays?: number;           // How long to keep in storage (default: 7)
  version?: number;           // Cache version (default: 2)
  skipStalenessCheck?: boolean; // Always refresh regardless of age (default: false)
}

/**
 * Fetcher function signature
 */
export type FetcherFunction<T> = () => Promise<T>;

/**
 * Sentinel function signature - returns a string that changes when data changes
 */
export type SentinelFunction = () => Promise<string | undefined>;

const DEFAULT_VERSION = 2;
const DEFAULT_TTL_MINUTES = 5;
const DEFAULT_TTL_DAYS = 7;

/**
 * Generate cache key
 */
function generateCacheKey(
  context: any,
  resourceId: string,
  version: number = DEFAULT_VERSION
): string {
  const tenant = String(context?.pageContext?.aadInfo?.tenantId || "tenant");
  const siteId = String(context?.pageContext?.site?.id || "site");
  const webId = String(context?.pageContext?.web?.id || "web");
  const rid = String(resourceId || "").toLowerCase().trim();
  return `AfifiPortal:cache:${tenant}:${siteId}:${webId}:${rid}:v${version}`;
}

/**
 * Read from cache
 */
function readCache<T>(cacheKey: string, version: number = DEFAULT_VERSION): CacheEnv<T> | null {
  try {
    const storage = new PnPClientStorage();
    const env = storage.local.get(cacheKey) as CacheEnv<T> | null;
    return env && env.version === version ? env : null;
  } catch {
    return null;
  }
}

/**
 * Write to cache
 */
function writeCache<T>(
  cacheKey: string,
  env: CacheEnv<T>,
  ttlDays: number = DEFAULT_TTL_DAYS
): void {
  try {
    const storage = new PnPClientStorage();
    const expiry = new Date(Date.now() + ttlDays * 864e5);
    storage.local.put(cacheKey, env, expiry);
  } catch (error) {
    console.error("Cache write error:", error);
  }
}

/**
 * Check if cache is stale based on age
 */
function isCacheStale(updatedUtc: string, ttlMinutes: number): boolean {
  const cacheAge = Date.now() - new Date(updatedUtc).getTime();
  return cacheAge > ttlMinutes * 60 * 1000;
}

/**
 * Generic cache-then-refresh function
 *
 * Behavior:
 * - NO CACHE: Awaits the fetch inline so the caller receives real data immediately.
 * - HAS CACHE (stale or sentinel changed): Returns cached data instantly, fires
 *   background refresh and notifies via onDelta when fresh data arrives.
 * - HAS CACHE (fresh, no sentinel): Returns cached data, skips refresh entirely.
 *
 * @param context - SharePoint context
 * @param resourceId - Unique identifier for the resource (listId, 'aad-users', etc.)
 * @param fetcher - Async function that fetches the data
 * @param sentinel - Optional async function that returns a change indicator
 * @param onDelta - Callback when fresh data is available
 * @param options - Cache behavior options
 */
export async function readCacheThenRefresh<T>(
  context: any,
  resourceId: string,
  fetcher: FetcherFunction<T>,
  sentinel?: SentinelFunction,
  onDelta?: (delta: CacheDelta<T>) => void,
  options: CacheOptions = {}
): Promise<{ env: CacheEnv<T> | null; cacheKey: string }> {
  const {
    ttlMinutes = DEFAULT_TTL_MINUTES,
    ttlDays = DEFAULT_TTL_DAYS,
    version = DEFAULT_VERSION,
    skipStalenessCheck = false
  } = options;

  const cacheKey = generateCacheKey(context, resourceId, version);
  const cached = readCache<T>(cacheKey, version);

  const cacheIsStale = !cached || isCacheStale(cached.updatedUtc, ttlMinutes);
  const shouldCheckForUpdates = skipStalenessCheck || cacheIsStale || !!sentinel;

  if (!shouldCheckForUpdates) {
    // Cache is fresh and no sentinel — nothing to do
    console.log(`[Cache] Using fresh cache for ${resourceId}, no update check needed`);
    return { env: cached, cacheKey };
  }

  // Core refresh logic extracted so it can be awaited or fire-and-forgotten
  const doRefresh = async (): Promise<CacheEnv<T> | null> => {
    try {
      let currentSentinel: string | undefined;

      if (sentinel) {
        currentSentinel = await sentinel();

        // Sentinel unchanged → just refresh the timestamp if stale, skip data fetch
        if (cached?.sentinel && cached.sentinel === currentSentinel) {
          console.log(`[Cache] Sentinel unchanged for ${resourceId}, skipping fetch`);

          if (cacheIsStale) {
            const refreshedEnv: CacheEnv<T> = {
              ...cached,
              updatedUtc: new Date().toISOString()
            };
            writeCache(cacheKey, refreshedEnv, ttlDays);
            console.log(`[Cache] Updated timestamp for ${resourceId} (data unchanged)`);
          }
          return null; // no new data to surface
        }

        console.log(`[Cache] Sentinel changed for ${resourceId}, fetching fresh data`);
      } else if (!cacheIsStale) {
        // No sentinel, cache is fresh → skip
        console.log(`[Cache] No sentinel and cache is fresh for ${resourceId}, skipping`);
        return null;
      }

      // Fetch fresh data
      const freshData = await fetcher();

      const nextEnv: CacheEnv<T> = {
        version,
        siteUrl: context?.pageContext?.web?.absoluteUrl,
        webId: String(context?.pageContext?.web?.id || ""),
        resourceId,
        updatedUtc: new Date().toISOString(),
        sentinel: currentSentinel,
        value: freshData,
        items: function (items: any): unknown {
          throw new Error("Function not implemented.");
        }
      };

      const prevStr = JSON.stringify(cached?.value ?? null);
      const nextStr = JSON.stringify(nextEnv.value);

      // Always write to update the timestamp; notify onDelta only if data changed
      writeCache(cacheKey, nextEnv, ttlDays);

      if (prevStr !== nextStr) {
        console.log(`[Cache] Data changed for ${resourceId}, updating cache`);
        onDelta?.({
          nextEnv,
          items: undefined
        });
      } else {
        console.log(`[Cache] Data unchanged for ${resourceId}, updating timestamp only`);
      }

      return nextEnv;
    } catch (error) {
      console.error(`[Cache] Refresh error for ${resourceId}:`, error);
      return null;
    }
  };

  // ─── KEY FIX ────────────────────────────────────────────────────────────────
  // No cache at all → await the fetch so the caller receives real data on the
  // very first load instead of an empty result followed by an onDelta update.
  // ────────────────────────────────────────────────────────────────────────────
  if (!cached) {
    console.log(`[Cache] No cache found for ${resourceId}, awaiting initial fetch`);
    const freshEnv = await doRefresh();

    // Re-read from storage (doRefresh already wrote it) so we return a
    // consistent CacheEnv shape regardless of what doRefresh returned.
    const written = readCache<T>(cacheKey, version);
    return { env: written ?? freshEnv, cacheKey };
  }

  // Has cache → return it immediately and refresh in the background
  doRefresh(); // intentionally not awaited
  return { env: cached, cacheKey };
}

/**
 * Clear cache for a specific resource
 */
export function clearCache(context: any, resourceId: string, version: number = DEFAULT_VERSION): void {
  try {
    const cacheKey = generateCacheKey(context, resourceId, version);
    const storage = new PnPClientStorage();
    storage.local.delete(cacheKey);
    console.log(`[Cache] Cleared cache for ${resourceId}`);
  } catch (error) {
    console.error(`[Cache] Error clearing cache for ${resourceId}:`, error);
  }
}

/**
 * Clear all AfifiPortal cache entries
 */
export function clearAllCache(): void {
  try {
    const storage = new PnPClientStorage();
    const keys = Object.keys(localStorage);
    const cacheKeys = keys.filter(k => k.startsWith("AfifiPortal:cache:"));

    cacheKeys.forEach(key => {
      storage.local.delete(key);
    });

    console.log(`[Cache] Cleared ${cacheKeys.length} cache entries`);
  } catch (error) {
    console.error("[Cache] Error clearing all cache:", error);
  }
}