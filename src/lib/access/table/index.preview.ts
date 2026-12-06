import type { AccessTableProps } from "./schema";

export const example = (locale: "en" | "fr"): AccessTableProps => ({
  locale,
  access: {
    project: "workspace",
    actions: ["report:read", "report:publish"],
    roles: {
      owner: ["report:read", "report:publish"],
      viewer: ["report:read"],
    },
    apiKeys: {
      user: ["report:read"],
      organization: ["report:read", "report:publish"],
    },
  },
  ...(locale === "fr"
    ? {
        labels: {
          roles: { owner: "Propriétaire", viewer: "Lecteur" },
          permissions: {
            report: {
              label: "Rapport",
              actions: { read: "Lire", publish: "Publier" },
            },
          },
        },
      }
    : {}),
});
