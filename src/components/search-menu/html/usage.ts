import type { Html } from "effect/ui/html";
import { FileText } from "lucide";
import { SearchMenu } from "@krak-stack/registry/search-menu/html";

export const pageSearch = <Msg>(h: Html.H<Msg>, openDocs: () => Msg) =>
  SearchMenu(h, {
    props: {
      groups: [
        {
          heading: "Pages",
          items: [
            {
              id: "docs",
              label: "Documentation",
              keywords: ["help", "guides"],
              icon: FileText,
            },
          ],
        },
      ],
    },
    onEmit: {
      Selected: ({ id }) => (id === "docs" ? openDocs() : undefined),
      QueryChanged: () => undefined,
      OpenChanged: () => undefined,
      Closed: () => undefined,
    },
  });
