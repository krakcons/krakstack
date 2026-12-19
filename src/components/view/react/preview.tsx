import { useState } from "react";
import { getLocale } from "@/paraglide/runtime";
import {
  initialView,
  updatePreviewView,
  viewPreviewExamples,
  viewPreviewProps,
} from "../index.preview";
import { ViewButton } from "./index";

const Example = ({ iconOnly }: { iconOnly: boolean }) => {
  const [value, setValue] = useState(initialView);
  const locale = getLocale();
  return (
    <ViewButton
      {...viewPreviewProps(locale, value, iconOnly)}
      onChange={(action) =>
        setValue((current) => updatePreviewView(current, action))
      }
    />
  );
};

export const Preview = () => (
  <div className="flex flex-wrap items-start gap-8">
    {viewPreviewExamples(getLocale()).map(({ key, label, iconOnly }) => (
      <section key={key} className="grid justify-items-start gap-2">
        <p className="text-muted-foreground text-sm">{label}</p>
        <Example iconOnly={iconOnly} />
      </section>
    ))}
  </div>
);
