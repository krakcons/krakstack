import { Schema } from "effect";
import { Cookies } from "effect/http";

export const registryTabCookies = {
  platform: "krakstack_docs_platform",
  installation: "krakstack_docs_installation",
};

const RegistryPlatformTab = Schema.Literals(["react", "html"]).annotate({
  identifier: "RegistryPlatformTab",
});
export const RegistryInstallationTab = Schema.Literals([
  "package",
  "command",
]).annotate({ identifier: "RegistryInstallationTab" });

export const defaultRegistryTabPreferences = {
  platform: "react",
  installation: "package",
} satisfies RegistryTabPreferences;

export type RegistryTabPreferences = {
  platform: typeof RegistryPlatformTab.Type;
  installation: typeof RegistryInstallationTab.Type;
};

export const getRegistryTabPreferences = (
  header: string,
): RegistryTabPreferences => {
  const cookies = Cookies.parseHeader(header);
  const platform = cookies[registryTabCookies.platform];
  const installation = cookies[registryTabCookies.installation];
  return {
    platform: Schema.is(RegistryPlatformTab)(platform)
      ? platform
      : defaultRegistryTabPreferences.platform,
    installation: Schema.is(RegistryInstallationTab)(installation)
      ? installation
      : defaultRegistryTabPreferences.installation,
  };
};
