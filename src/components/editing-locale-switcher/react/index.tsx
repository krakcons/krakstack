import { SquarePen } from "lucide-react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  useKrakstackLocale,
  useKrakstackLocales,
} from "@/components/ui/krakstack-provider";
import { resolveEditingLocaleSwitcherClasses } from "../classes";
import { editingLocaleMessages } from "../index";
import type { EditingLocaleSwitcherProps } from "../schema";
export { editingLocales } from "../index";
export type {
  EditingLocaleSwitcherMessages,
  EditingLocaleSwitcherMessageTranslations,
} from "../schema";
export type EditingLocale = string;

export function EditingLocaleSwitcher({
  classes: classOverrides,
  locale: localeOverride,
  locales: localeOverrides,
  messages,
  value,
  onValueChange,
}: EditingLocaleSwitcherProps & {
  onValueChange: (value: EditingLocale) => void;
}) {
  const editingLocaleSwitcherClasses =
    resolveEditingLocaleSwitcherClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const locales = useKrakstackLocales(localeOverrides);
  const labels = editingLocaleMessages(locale, messages);
  const localeOptions = locales.map((value) => ({
    value,
    label: labels.localeName(value),
  }));

  return (
    <Select
      items={localeOptions}
      value={value}
      onValueChange={(nextValue) => {
        if (nextValue !== null) onValueChange(nextValue);
      }}
    >
      <SelectTrigger
        id="editing-locale"
        className={editingLocaleSwitcherClasses.root}
      >
        <Label
          htmlFor="editing-locale"
          className="text-muted-foreground text-sm"
        >
          <SquarePen className="size-4 sm:hidden" />
          <div className="sr-only sm:not-sr-only">{labels.label}</div>
        </Label>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {localeOptions.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
