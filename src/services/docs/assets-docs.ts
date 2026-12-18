import { AssetsAccess } from "@krak-stack/registry/assets/access";
import type { AccessTableProps } from "@/lib/access/table/schema";

export const assetsAccessTable = (locale: "en" | "fr"): AccessTableProps => ({
  access: AssetsAccess,
  locale,
  labels:
    locale === "fr"
      ? {
          roles: {
            owner: "Propriétaire",
            admin: "Administrateur",
            member: "Membre",
          },
          permissions: {
            asset: {
              label: "Fichier",
              actions: {
                list: "Lister",
                read: "Lire",
                create: "Téléverser",
                update: "Remplacer",
                delete: "Supprimer",
              },
            },
          },
        }
      : {
          permissions: {
            asset: {
              label: "File",
              actions: {
                list: "List",
                read: "Read",
                create: "Upload",
                update: "Replace",
                delete: "Delete",
              },
            },
          },
        },
});
