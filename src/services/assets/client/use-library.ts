import { useMemo } from "react";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  assetLibraryBehaviours,
  assetLibraryOptions,
  assetLibrarySnapshot,
  disabledAssetListLayer,
  emptyAssetLibrary,
  type AssetLibraryAccess,
  type AssetLibraryRuntime,
} from "./library";

export type { AssetLibraryAccess, AssetLibraryRuntime } from "./library";

const AssetLibraryView = React.component(assetLibraryOptions).make(
  assetLibraryBehaviours,
);

const disabled = AssetLibraryView.pipe(
  Component.provide(disabledAssetListLayer),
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
        ? AssetLibraryView.pipe(Component.provide(runtime.layer))
        : disabled,
    [runtime, scopeKey, showFiles],
  );
  const { queries } = React.useView(model, {
    access: runtime && scopeKey && access ? access : noAccess,
  });
  const result = queries?.library;
  const enabled = runtime !== undefined && scopeKey !== undefined;
  return useMemo(
    () =>
      enabled
        ? assetLibrarySnapshot(result ?? AsyncResult.initial())
        : emptyAssetLibrary,
    [enabled, result],
  );
};
