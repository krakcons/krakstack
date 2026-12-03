import { createContext, useContext, useState, type ReactNode } from "react";
import {
  defaultRegistryTabPreferences,
  registryTabCookies,
  type RegistryTabPreferences,
} from "@/lib/registry-tab-preferences";

type SelectTab = <Group extends keyof RegistryTabPreferences>(
  group: Group,
  value: RegistryTabPreferences[Group],
) => void;

const RegistryTabPreferencesContext = createContext<{
  preferences: RegistryTabPreferences;
  select: SelectTab;
}>({
  preferences: defaultRegistryTabPreferences,
  select: () => {},
});

export const RegistryTabPreferencesProvider = ({
  initial,
  children,
}: {
  initial: RegistryTabPreferences;
  children: ReactNode;
}) => {
  const [preferences, setPreferences] = useState(initial);
  const select: SelectTab = (group, value) => {
    setPreferences((previous) => ({ ...previous, [group]: value }));
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${registryTabCookies[group]}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  };

  return (
    <RegistryTabPreferencesContext.Provider value={{ preferences, select }}>
      {children}
    </RegistryTabPreferencesContext.Provider>
  );
};

export const useRegistryTabPreference = <
  Group extends keyof RegistryTabPreferences,
>(
  group: Group,
) => {
  const { preferences, select } = useContext(RegistryTabPreferencesContext);
  return {
    preference: preferences[group],
    select: (value: RegistryTabPreferences[Group]) => select(group, value),
  };
};
