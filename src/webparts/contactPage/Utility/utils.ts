import "@pnp/sp";
import "@pnp/sp/webs";
import "@pnp/sp/lists";
import "@pnp/sp/items";
import "@pnp/sp/site-users/web";
import { CacheDelta, CacheOptions, CacheEnv } from "../../../utilities/cache/cache-core";
import { readSPListCacheThenRefresh } from "../../../utilities/cache/cache-sharepoint";
import { WebPartContext } from "@microsoft/sp-webpart-base";

export async function readContactsCacheThenRefresh(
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
        // "/Id",
        "Attachments",
        "AttachmentFiles"
      ],
      expand: [
        "AttachmentFiles",
      ],
      expandPersonFields: true,
      filter: `IsActive eq 1`,
      orderBy: "Order0",
      ascending: false,
      top: 5000,
      fetchAll: true
    },
    // Bump only the contact-list cache so previously cached person IDs are
    // replaced with expanded user display values.
    { ...cacheOptions, version: 3 }
  );
}
