import { Effect, Schema } from "effect";
import { Command, Mount, UiSchema } from "effect/ui";
import { Html, HtmlSubscription } from "effect/ui/html";
import { LocaleSwitcher } from "@/components/locale-switcher/html";
import { ThemeSwitcher } from "@/components/theme-switcher/html";
import { ThemeSchema } from "@/components/theme-switcher/schema";
import { DocsLocale } from "@/services/docs/schema";
import { setLocale } from "@/paraglide/runtime";

const Message = UiSchema.TaggedEnum({
  Loaded: { theme: ThemeSchema },
  SelectedTheme: { theme: ThemeSchema },
  SystemChanged: {},
  SelectedLocale: { locale: Schema.String },
});

const applyTheme = (theme: typeof ThemeSchema.Type) => {
  const root = document.documentElement;
  const dark =
    theme === "dark" ||
    (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = theme;
  root.classList.toggle("dark", dark);
  root.classList.toggle("light", !dark);
};

const ApplyTheme = Command.make(
  "Site/ApplyTheme",
  { args: { theme: ThemeSchema, persist: Schema.Boolean } },
  ({ theme, persist }) =>
    Effect.sync(() => {
      applyTheme(theme);
      if (persist) {
        try {
          localStorage.setItem("theme", theme);
        } catch {
          /* Storage may be unavailable. */
        }
      }
    }),
);

const LoadTheme = Mount.make("Site/LoadTheme", { args: {} }, () =>
  Effect.sync(() => {
    const theme = document.documentElement.dataset.theme;
    return Message.Loaded({
      theme: Schema.is(ThemeSchema)(theme) ? theme : "system",
    });
  }),
);

const SetLocale = Command.make(
  "Site/SetLocale",
  { args: { locale: DocsLocale } },
  ({ locale }) => Effect.promise(() => Promise.resolve(setLocale(locale))),
);

export const SiteAppearance = Html.component({
  name: "SiteAppearance",
  props: Schema.Struct({ locale: DocsLocale }),
  model: Schema.NullOr(ThemeSchema),
  message: Message,
  restore: false,
}).make({
  init: () => null,
  update: {
    Loaded: ($, { theme }) => $.set(theme),
    SelectedTheme: ($, { theme }) =>
      $.set(theme).run(
        ApplyTheme.make({ theme, persist: true }).pipe(Command.asNoop),
      ),
    SystemChanged: ($) =>
      $.model === "system"
        ? $.run(
            ApplyTheme.make({ theme: $.model, persist: false }).pipe(
              Command.asNoop,
            ),
          )
        : $.model,
    SelectedLocale: ($, { locale }) =>
      Schema.is(DocsLocale)(locale)
        ? $.run(SetLocale.make({ locale }).pipe(Command.asNoop))
        : $.model,
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery("(prefers-color-scheme: dark)", () =>
      Message.SystemChanged(),
    ),
  ],
  view: (h, value) =>
    h.div
      .class("flex items-center gap-1")
      .onMount(LoadTheme({}))
      .children(
        ThemeSwitcher(h, {
          props: { locale: h.props.locale, value: value ?? "system" },
          onEmit: {
            ThemeChanged: ({ value }) =>
              Message.SelectedTheme({ theme: value }),
          },
        }),
        LocaleSwitcher(h, {
          props: { locale: h.props.locale, locales: ["en", "fr"] },
          onEmit: { LocaleChanged: Message.SelectedLocale },
        }),
      ),
});
