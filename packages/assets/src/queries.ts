import { Effect } from "effect";
import { AssetsClient } from "./client.js";
import { AssetList } from "./services/assets/library.js";
export {
  AssetList,
  AssetListArgsSchema,
  AssetLibraryModel,
  assetListArgs,
} from "./services/assets/library.js";
export type {
  AssetListArgs,
  AssetLibraryAccess,
  AssetLibraryRuntime,
} from "./services/assets/library.js";

export const assetListLayer = AssetList.toLayer(
  Effect.gen(function* () {
    const client = yield* AssetsClient;
    return ({ scopeKey: _, showFiles, ...query }) =>
      client.assets.list({ query }).pipe(
        Effect.mapError((error) =>
          error._tag === "Unauthorized"
            ? "unauthorized"
            : error._tag === "Forbidden"
              ? "forbidden"
              : "unavailable",
        ),
        Effect.map((page) =>
          showFiles
            ? page
            : {
                ...page,
                items: page.items.map(({ url: _, ...item }) => item),
              },
        ),
      );
  }),
);
