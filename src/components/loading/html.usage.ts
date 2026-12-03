import type { Html } from "effect/ui/html";
import { Loading } from "@krak-stack/registry/loading/html";

export const pendingPage = <Msg>(h: Html.H<Msg>) =>
  Loading(h, { props: { variant: "centered" } });

export const refreshingRecords = <Msg>(h: Html.H<Msg>) =>
  Loading(h, {
    props: { className: "justify-start", label: "Refreshing records…" },
  });
