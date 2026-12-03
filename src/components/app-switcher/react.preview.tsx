import { BookOpen, Layers, MessagesSquare } from "lucide-react";
import { AppSwitcher } from "./react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { appSwitcherExamples } from "./index.preview";

const icons = { book: BookOpen, layers: Layers, messages: MessagesSquare };

export const Preview = () => (
  <div className="flex items-center justify-between gap-4">
    <p className="text-muted-foreground text-sm">
      {m.new_components_switcher_help()}
    </p>
    <AppSwitcher
      locale={getLocale()}
      currentApp="learning"
      items={appSwitcherExamples().map(({ icon, ...item }) => {
        const Icon = icons[icon];
        return { ...item, icon: <Icon /> };
      })}
    />
  </div>
);
