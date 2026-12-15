"use client";

import { createContext, type ReactNode, useContext } from "react";
import { defaultKrakstackLocale, resolveKrakstackLocaleConfig } from "../index";
import type { KrakstackLocaleConfig } from "../schema";

type KrakstackContextValue = {
  locale: string;
  locales: readonly string[];
};

const KrakstackContext = createContext<KrakstackContextValue>({
  ...resolveKrakstackLocaleConfig({ locale: defaultKrakstackLocale }),
});

export type KrakstackProviderProps = KrakstackLocaleConfig & {
  children: ReactNode;
};

export const KrakstackProvider = ({
  children,
  locale,
  locales,
}: KrakstackProviderProps) => (
  <KrakstackContext.Provider
    value={resolveKrakstackLocaleConfig({ locale, locales })}
  >
    {children}
  </KrakstackContext.Provider>
);

export const useKrakstackLocale = (locale?: string) => {
  const context = useContext(KrakstackContext);
  return locale ?? context.locale;
};

export const useKrakstackLocales = (locales?: readonly string[]) => {
  const context = useContext(KrakstackContext);
  return locales ?? context.locales;
};
