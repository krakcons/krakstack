import type { ReactNode } from "react";
import { KrakstackProvider } from "@krak-stack/registry/krakstack-provider/react";

export const AppProviders = ({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) => (
  <KrakstackProvider locale={locale} locales={["en", "fr"]}>
    {children}
  </KrakstackProvider>
);
