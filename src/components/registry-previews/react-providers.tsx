import { RegistryProvider } from "@effect/atom-react";
import type { ReactNode } from "react";
import { KrakstackProvider } from "@/components/krakstack-provider/react";
import { TooltipProvider } from "@/components/ui/tooltip";

export const RegistryReactProviders = ({
  locale,
  children,
}: {
  locale: "en" | "fr";
  children: ReactNode;
}) => (
  <RegistryProvider defaultIdleTTL={400}>
    <KrakstackProvider locale={locale} locales={["en", "fr"]}>
      <TooltipProvider>{children}</TooltipProvider>
    </KrakstackProvider>
  </RegistryProvider>
);
