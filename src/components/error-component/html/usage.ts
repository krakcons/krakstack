import type { Html } from "effect/ui/html";
import { ErrorComponent } from "@krak-stack/registry/error-component/html";

// Pass an application-approved message, not a stack or transport response.
export const errorView = (
  h: Html.H<{ readonly _tag: "RetryRoute" }>,
  pathname: string,
  message: string,
) =>
  ErrorComponent(h, {
    props: { pathname, homeHref: "/", error: { message } },
    onEmit: { Retry: () => ({ _tag: "RetryRoute" }) as const },
  });
