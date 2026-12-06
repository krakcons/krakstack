import type { AccessTableProps } from "./schema";

const messages = {
  en: {
    resource: "Resource",
    action: "Action",
    allowed: "Allowed",
    denied: "Not allowed",
    rolePermissions: "Role grants",
    apiKeyPermissions: "API-key assignable permissions",
    userKey: "User key",
    organizationKey: "Organization key",
  },
  fr: {
    resource: "Ressource",
    action: "Action",
    allowed: "Autorisé",
    denied: "Non autorisé",
    rolePermissions: "Droits des rôles",
    apiKeyPermissions: "Autorisations attribuables aux clés API",
    userKey: "Clé utilisateur",
    organizationKey: "Clé d’organisation",
  },
} as const;

const label = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

export const accessTable = ({
  access,
  labels,
  locale,
  messages: overrides,
}: AccessTableProps) => {
  const defaults =
    locale?.toLowerCase().split("-")[0] === "fr" ? messages.fr : messages.en;
  const text = {
    action: overrides?.action ?? defaults.action,
    allowed: overrides?.allowed ?? defaults.allowed,
    apiKeyPermissions:
      overrides?.apiKeyPermissions ?? defaults.apiKeyPermissions,
    denied: overrides?.denied ?? defaults.denied,
    organizationKey: overrides?.organizationKey ?? defaults.organizationKey,
    resource: overrides?.resource ?? defaults.resource,
    rolePermissions: overrides?.rolePermissions ?? defaults.rolePermissions,
    userKey: overrides?.userKey ?? defaults.userKey,
  };
  const table = (
    title: string,
    columns: readonly {
      id: string;
      label: string;
      grants: readonly string[];
    }[],
  ) => ({
    title,
    columns,
    rows: access.actions.map((permission) => {
      const separator = permission.indexOf(":");
      const resource =
        separator < 0 ? permission : permission.slice(0, separator);
      const action =
        separator < 0 ? permission : permission.slice(separator + 1);
      return {
        permission,
        resource,
        action,
        resourceLabel:
          labels?.permissions?.[resource]?.label ?? label(resource),
        actionLabel:
          labels?.permissions?.[resource]?.actions[action] ?? label(action),
        cells: columns.map(({ id, grants }) => ({
          id,
          allowed: grants.includes(permission),
        })),
      };
    }),
  });
  const tables = [
    table(
      text.rolePermissions,
      Object.entries(access.roles).map(([id, grants]) => ({
        id,
        label: labels?.roles?.[id] ?? label(id),
        grants: grants ?? [],
      })),
    ),
  ];
  if (access.apiKeys) {
    tables.push(
      table(text.apiKeyPermissions, [
        { id: "user", label: text.userKey, grants: access.apiKeys.user },
        {
          id: "organization",
          label: text.organizationKey,
          grants: access.apiKeys.organization,
        },
      ]),
    );
  }
  return { text, tables };
};
