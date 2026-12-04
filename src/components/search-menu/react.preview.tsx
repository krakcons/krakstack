import { BookOpen, Package } from "lucide-react";
import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { SearchMenu } from "./react";
import { searchMenuExample } from "./index.preview";

const icons = { book: BookOpen, package: Package };

export const Preview = () => {
  const [selection, setSelection] = useState("");
  const { heading, items } = searchMenuExample();

  return (
    <div className="space-y-3">
      <SearchMenu
        locale={getLocale()}
        shortcutScope="trigger"
        placeholder={m.home_browse_registry()}
        groups={[
          {
            heading,
            items: items.map(({ icon, ...item }) => {
              const Icon = icons[icon];
              return { ...item, icon: <Icon aria-hidden /> };
            }),
          },
        ]}
        onSelect={(item) => setSelection(item.label)}
      />
      <output>{selection}</output>
    </div>
  );
};
