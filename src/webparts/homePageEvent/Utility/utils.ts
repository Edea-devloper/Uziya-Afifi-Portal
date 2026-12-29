import {
  readSPListCacheThenRefresh,
} from "../../../utilities/cache/cache-sharepoint";

import { CacheEnv, CacheDelta, CacheOptions } from "../../../utilities/cache/cache-core";
import { WebPartContext } from "@microsoft/sp-webpart-base";
export interface IEventItem {
  Id: number;
  Title: string;
  Date: string;
  StartTime: string;
  EndTime: string;
  Order0?: number;
  IsActive: boolean;
}

export async function readHomePageEventCacheThenRefresh(
  context: WebPartContext,
  listId: string,
  onDelta?: (delta: CacheDelta<IEventItem[]>) => void,
  cacheOptions?: CacheOptions
): Promise<{ env: CacheEnv<IEventItem[]> | null; cacheKey: string }> {

  const today = new Date();

  // Build a date-only string like "2026-04-14" to avoid UTC offset issues.
  // SharePoint's datetime filter accepts a date-only value and treats it as
  // midnight in the site's local timezone, matching how date-only columns are stored.
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const todayDateOnly = `${year}-${month}-${day}`; // e.g. "2026-04-14"

  return readSPListCacheThenRefresh<IEventItem>(
    context,
    listId,
    onDelta,
    {
      select: ["*"],
      expand: [],
      filter: `IsActive eq 1`,
      orderBy: "Order0",
      ascending: true,
      top: 5000,
      fetchAll: true
    },
    cacheOptions
  );
}