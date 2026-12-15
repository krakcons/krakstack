import { SearchMenu } from "@krak-stack/registry/search-menu/react";
import { FileText } from "lucide-react";

export const PageSearch = ({ openDocs }: { openDocs: () => void }) => (
  <SearchMenu
    groups={[
      {
        heading: "Pages",
        items: [
          {
            id: "docs",
            label: "Documentation",
            keywords: ["help", "guides"],
            icon: <FileText aria-hidden />,
            onSelect: openDocs,
          },
        ],
      },
    ]}
  />
);
