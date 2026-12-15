import { ErrorComponent } from "@krak-stack/registry/error-component/react";
import { createRootRoute } from "@tanstack/react-router";

export const Route = createRootRoute({
  errorComponent: ErrorComponent,
});
