import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Languages } from "lucide-react";
import { Option, Schema } from "effect";
import {
  useKrakstackLocale,
  useKrakstackLocales,
} from "@/components/ui/krakstack-provider";

import { localeMessages } from "../index";
import type { LocaleSwitcherProps as SharedProps } from "../schema";
export { locales } from "../index";
export type {
  LocaleSwitcherMessages,
  LocaleSwitcherMessageTranslations,
} from "../schema";

type LocaleSwitcherProps = SharedProps & {
  onLocaleChange: (locale: string) => void;
};

export const LocaleSwitcher = ({
  locale: localeOverride,
  locales: localeOverrides,
  messages,
  onLocaleChange,
}: LocaleSwitcherProps) => {
  const locale = useKrakstackLocale(localeOverride);
  const localeOptions = useKrakstackLocales(localeOverrides);
  const labels = localeMessages(locale, messages);
  const LocaleSchema = Schema.String.check(
    Schema.makeFilter((value) => localeOptions.includes(value)),
  ).annotate({ identifier: "Locale" });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="icon" aria-label={labels.title}>
            <Languages className="size-4" />
            <span className="sr-only">{labels.title}</span>
          </Button>
        }
      />
      <DropdownMenuContent className="w-32">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.title}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            aria-label={labels.title}
            value={locale}
            onValueChange={(value) =>
              Schema.decodeUnknownOption(LocaleSchema)(value).pipe(
                Option.match({
                  onNone: () => undefined,
                  onSome: onLocaleChange,
                }),
              )
            }
          >
            {localeOptions.map((l) => (
              <DropdownMenuRadioItem key={l} value={l}>
                {labels.localeName(l)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
