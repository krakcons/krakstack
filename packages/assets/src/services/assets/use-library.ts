import { useMemo } from "react";
import { Effect } from "effect";
import { Component } from "effect/ui";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  AssetLibraryModel,
  AssetList,
  emptyAssetLibrary,
  type AssetLibraryAccess,
  type AssetLibraryRuntime,
} from "./library";

export type { AssetLibraryAccess, AssetLibraryRuntime } from "./library";

const disabled = AssetLibraryModel.pipe(
  Component.provide(AssetList.toLayer(() => Effect.fail("unavailable"))),
);
const noAccess = { scopeKey: "disabled", permissions: [] } as const;

export const useAssetLibrary = (
  runtime?: AssetLibraryRuntime,
  access?: AssetLibraryAccess,
) => {
  const scopeKey = access?.permissions.includes("list")
    ? access.scopeKey
    : undefined;
  const showFiles = access?.permissions.includes("read") ?? false;
  const model = useMemo(
    () =>
      runtime && scopeKey
        ? AssetLibraryModel.pipe(Component.provide(runtime.layer))
        : disabled,
    [runtime, scopeKey, showFiles],
  );
  const { model: snapshot } = useModel(model, {
    access: runtime && scopeKey && access ? access : noAccess,
  });
  return runtime && scopeKey ? snapshot : emptyAssetLibrary;
};
