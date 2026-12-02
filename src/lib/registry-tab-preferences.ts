import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { Schema } from "effect";
import { Cookies } from "effect/http";

export const registryTabCookies = {
  platform: "krakstack_docs_platform",
  installation: "krakstack_docs_installation",
};

export const RegistryPlatformTab = Schema.Literals([
  "react",
  "html",
  "native",
]).annotate({
  identifier: "RegistryPlatformTab",
});
export const RegistryInstallationTab = Schema.Literals([
  "package",
  "command",
]).annotate({ identifier: "RegistryInstallationTab" });

const readCookie = createIsomorphicFn()
  .server((name: string) => getCookie(name))
  .client((name: string) => Cookies.parseHeader(document.cookie)[name]);

export const defaultRegistryTabPreferences = {
  platform: "react",
  installation: "package",
} satisfies RegistryTabPreferences;

export type RegistryTabPreferences = {
  platform: typeof RegistryPlatformTab.Type;
  installation: typeof RegistryInstallationTab.Type;
};

export const getRegistryTabPreferences = (): RegistryTabPreferences => {
  const platform = readCookie(registryTabCookies.platform);
  const installation = readCookie(registryTabCookies.installation);
  return {
    platform: Schema.is(RegistryPlatformTab)(platform)
      ? platform
      : defaultRegistryTabPreferences.platform,
    installation: Schema.is(RegistryInstallationTab)(installation)
      ? installation
      : defaultRegistryTabPreferences.installation,
  };
};
