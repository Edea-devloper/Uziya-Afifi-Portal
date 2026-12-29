import { 
  readSPListCacheThenRefresh,  
} from "../../../utilities/cache/cache-sharepoint";
// import { readAADUsersCacheThenRefresh, IAADUser } from "./cache-graph";
import { CacheEnv, CacheDelta, CacheOptions } from "../../../utilities/cache/cache-core";
import { WebPartContext } from "@microsoft/sp-webpart-base";

export async function readHomePageBannerCacheThenRefresh(
  context: WebPartContext,
  listId: string,
  onDelta?: (delta: CacheDelta<any[]>) => void,
  cacheOptions?: CacheOptions
): Promise<{ env: CacheEnv<any[]> | null; cacheKey: string }> {
  return readSPListCacheThenRefresh<any>(
    context,
    listId,
    onDelta,
    {
      select: [
        "*",
        "Attachments",
        "AttachmentFiles"
      ],
      expand: ["AttachmentFiles"],
      filter: "", // Add filter if needed
      orderBy: "",
      ascending: false,
      top: 5000,
      fetchAll: true
    },
    cacheOptions
  );
}