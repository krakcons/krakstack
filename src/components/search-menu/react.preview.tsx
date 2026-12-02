import { BookOpen, Package } from "lucide-react";
import { useState } from "react";
import { m } from "@/paraglide/messages";
import { SearchMenu } from "./react";

export const Preview = () => {
  const [selection, setSelection] = useState("");

  return (
    <div className="space-y-3">
      <SearchMenu
        enableShortcut={false}
        placeholder={m.home_browse_registry()}
        groups={[
          {
            heading: m.app_name(),
            items: [
              {
                id: "docs",
                label: m.home_nav_docs(),
                icon: <BookOpen aria-hidden />,
              },
              {
                id: "packages",
                label: m.krakstack_packages_heading(),
                icon: <Package aria-hidden />,
              },
            ],
          },
        ]}
        onSelect={(item) => setSelection(item.label)}
      />
      <output>{selection}</output>
    </div>
  );
};
