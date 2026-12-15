import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AssetsAccess } from "@krak-stack/registry/assets/access";
import { AccessTable } from "@/lib/access/table/react";
import { escapeHtml } from "@/components/markdown/server";
import type { DocsPage } from "./index";

export const renderAssetsDocs = (page: DocsPage): DocsPage => {
  const fr = page.locale === "fr";
  const matrix = renderToStaticMarkup(
    createElement(AccessTable, {
      access: AssetsAccess,
      locale: page.locale,
      labels: fr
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
    }),
  );
  return {
    ...page,
    html: page.html
      .replace("<p>{{assets-access-table}}</p>", () => matrix)
      .replace(
        "<p>{{assets-api-reference}}</p>",
        () =>
          `<iframe src="/api/assets/docs" title="${escapeHtml(page.title)}" loading="lazy" class="my-5 h-[min(72vh,52rem)] min-h-96 w-full rounded-lg border"></iframe>`,
      ),
  };
};
