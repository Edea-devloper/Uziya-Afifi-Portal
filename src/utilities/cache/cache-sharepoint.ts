import { 
  readCacheThenRefresh, 
  CacheEnv, 
  CacheDelta, 
  CacheOptions 
} from "./cache-core";
import { spfi, SPFI, SPFx } from "@pnp/sp";
import "@pnp/sp/webs";
import "@pnp/sp/lists";
import "@pnp/sp/items";
import "@pnp/sp/batching";
import "@pnp/sp/fields";
import { SPHttpClient, SPHttpClientResponse } from '@microsoft/sp-http';  

let _sp: SPFI | any = null;

const getSP = (context?: any): SPFI => {
  if (context) {
    _sp = spfi().using(SPFx(context));
  }
  return _sp;
};

/**
 * Get SharePoint list sentinel (LastItemModifiedDate + ItemCount)
 * This changes when list items are added, modified, or deleted
 * 
 * IMPORTANT: Uses direct REST API with cache-busting to prevent browser caching
 */
export async function getSharePointListSentinel(
  context: any,
  listId: string
): Promise<string | undefined> {
  try {
    const cleanListId = listId?.replace(/[{}]/g, "");
    const webUrl = context.pageContext.web.absoluteUrl.replace(/\/$/, "");
    
    // Add cache-busting query parameter to prevent browser caching
    const cacheBuster = `_=${Date.now()}`;
    const url = `${webUrl}/_api/web/lists(guid'${cleanListId}')?$select=LastItemModifiedDate,ItemCount&${cacheBuster}`;
    
    // Use SPHttpClient with cache-busting headers
    // Note: We intentionally DON'T override the Accept header
    // SPHttpClient provides its own default Accept header which SharePoint requires
    const response: SPHttpClientResponse = await context.spHttpClient.get(
      url,
      SPHttpClient.configurations.v1
      // No headers object - let SPHttpClient handle Accept header
    );

    if (!response.ok) {
      console.error(`[Sentinel] HTTP ${response.status} for ${cleanListId}`);
      return undefined;
    }

    const data = await response.json();
    const sentinel = `${data.LastItemModifiedDate}_${data.ItemCount}`;
    
    console.log(`[Sentinel] ${cleanListId} = ${sentinel}`);
    return sentinel;
  } catch (error) {
    console.error("Error fetching list sentinel:", error);
    return undefined;
  }
}

/**
 * SharePoint list fetch options
 */
export interface SPListFetchOptions {
  select?: string[];
  expand?: string[];
  filter?: string;
  orderBy?: string;
  ascending?: boolean;
  top?: number;
  fetchAll?: boolean;
  /** Expands person fields with display values instead of returning only IDs. */
  expandPersonFields?: boolean;
}

/**
 * Generic SharePoint list cache helper
 * 
 * @param context - SharePoint context
 * @param listId - List GUID
 * @param onDelta - Callback when fresh data arrives
 * @param fetchOptions - OData query options (select, filter, etc.)
 * @param cacheOptions - Cache behavior options
 */
export async function readSPListCacheThenRefresh<T = any>(
  context: any,
  listId: string,
  onDelta?: (delta: CacheDelta<T[]>) => void,
  fetchOptions: SPListFetchOptions = {},
  cacheOptions: CacheOptions = {}
): Promise<{ env: CacheEnv<T[]> | null; cacheKey: string }> {
  
  const {
    select = ["*"],
    expand = [],
    filter = "",
    orderBy = "",
    ascending = true,
    top = 5000,
    fetchAll = false,
    expandPersonFields = false
  } = fetchOptions;

  // Clean list ID
  const cleanListId = listId?.replace(/[{}]/g, "");

  // Fetcher function
  const fetcher = async (): Promise<T[]> => {
    try {
      const _sp = getSP(context);
      
      const list = _sp.web.lists.getById(cleanListId);
      let query = list.items;
      const querySelect = [...select];
      const queryExpand = [...expand];

      if (expandPersonFields) {
        const fields = await list.fields.select("InternalName", "TypeAsString", "Hidden", "ReadOnlyField")();
        fields
          .filter((field: any) =>
            !field.Hidden &&
            !field.ReadOnlyField &&
            (field.TypeAsString === "User" || field.TypeAsString === "UserMulti")
          )
          .forEach((field: any) => {
            const internalName = field.InternalName;
            querySelect.push(`${internalName}/Id`, `${internalName}/Title`, `${internalName}/EMail`);
            queryExpand.push(internalName);
          });
      }

      if (top) query = query.top(top);
      if (querySelect.length > 0) query = query.select(...querySelect);
      if (queryExpand.length > 0) query = query.expand(...queryExpand);
      if (filter) query = query.filter(filter);
      if (orderBy) query = query.orderBy(orderBy, ascending);

      const allItems: T[] = [];
      for await (const page of query) {
        allItems.push(...(page as T[]));
        if (!fetchAll) break; // stop after first page unless explicitly told to fetch all
      }
      return allItems;
    } catch (error) {
      console.error("Error fetching SharePoint list:", error);
      return [];
    }
  };

  // Sentinel function
  const sentinel = () => getSharePointListSentinel(context, cleanListId);

  // Use core cache
  return readCacheThenRefresh<T[]>(
    context,
    cleanListId,
    fetcher,
    sentinel,
    onDelta,
    cacheOptions
  );
}
