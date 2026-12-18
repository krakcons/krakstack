import { Redacted, Schema } from "effect";
import { UiSchema, type View } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  ArrowUpRight,
  Blocks,
  CalendarDays,
  Check,
  Clock,
  Database,
  FileUp,
  Layers3,
  ListMusic,
  Mail,
  MessageSquare,
  Music2,
  Palette,
  Phone,
  QrCode,
  ScanFace,
  Sparkles,
  SquareTerminal,
  TextQuote,
  type IconNode,
} from "lucide";
import { AnimatedList } from "@/components/animated-list/html";
import { AnimatedNumber } from "@/components/animated-number/html";
import { ChoiceCards } from "@/components/choice-cards/html";
import {
  channelOptions,
  initialChannel,
} from "@/components/choice-cards/index.preview";
import { CodeBlock } from "@/components/code-block/html";
import { ColorInput } from "@/components/color-input/html";
import { DateInput } from "@/components/date-input/html";
import { Button } from "@/components/effectcn/button";
import { Input } from "@/components/effectcn/input";
import { FileInput } from "@/components/file-input/html";
import { Identicon } from "@/components/identicon/html";
import { PhoneNumberInput } from "@/components/phone-number-input/html";
import { initialPhone } from "@/components/phone-number-input/index.preview";
import { PhoneCountrySchema } from "@/components/phone-number-input/schema";
import { QRCode } from "@/components/qr-code/html";
import { RichTextEditor } from "@/components/rich-text-editor/html";
import { StatsCard, StatsCardGroup } from "@/components/stats-card/html";
import { TimeInput } from "@/components/time-input/html";
import { TimezoneInput } from "@/components/timezone-input/html";
import { initialZone } from "@/components/timezone-input/index.preview";
import { createLucideIcon } from "@/lib/lucide-effect";
import { getRegistryGroup, registryItems } from "@/lib/registry";
import { richTextFromString } from "@/lib/rich-text/model";
import { RichTextDocument } from "@/lib/rich-text/schema";
import { m } from "@/paraglide/messages";
import { localizeHref } from "@/paraglide/runtime";
import { DocsLocale } from "@/services/docs/schema";

const swatches = ["#2563eb", "#7c3aed", "#047857", "#c2410c"];
const tileTints = [
  "bg-sky-50 dark:bg-sky-950/35",
  "bg-violet-50 dark:bg-violet-950/35",
  "bg-amber-50 dark:bg-amber-950/35",
  "bg-emerald-50 dark:bg-emerald-950/35",
  "bg-rose-50 dark:bg-rose-950/35",
];
const tracks = {
  blue: {
    title: m.home_gallery_track_blue,
    classes: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  },
  green: {
    title: m.home_gallery_track_green,
    classes: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  purple: {
    title: m.home_gallery_track_purple,
    classes: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  },
};
const Track = Schema.Literals(["blue", "green", "purple"]);
const isTrack = Schema.is(Track);
const Playlist = Schema.Array(Track);
const SelectedFile = Schema.NullOr(Schema.Redacted(Schema.File));
const Timezone = Schema.NullOr(Schema.String);
const PhoneValue = Schema.Redacted(Schema.String);
const Model = Schema.Struct({
  seed: Schema.String,
  playlist: Playlist,
  document: RichTextDocument,
  date: Schema.String,
  time: Schema.String,
  timezone: Timezone,
  color: Schema.String,
  file: SelectedFile,
  channel: Schema.String,
  url: Schema.String,
  count: Schema.Int,
  phone: PhoneValue,
  country: PhoneCountrySchema,
}).annotate({ identifier: "HomeGalleryModel" });
const Message = UiSchema.TaggedEnum({
  SeedChanged: { value: Schema.String },
  PlaylistReversed: {},
  PlaylistReordered: { items: Playlist },
  DocumentChanged: { value: RichTextDocument },
  DateChanged: { value: Schema.String },
  TimeChanged: { value: Schema.String },
  TimezoneChanged: { value: Timezone },
  ColorChanged: { value: Schema.String },
  FileChanged: { file: SelectedFile },
  ChannelChanged: { value: Schema.String },
  UrlChanged: { value: Schema.String },
  Incremented: {},
  Reset: {},
  PhoneChanged: { phone: PhoneValue, country: PhoneCountrySchema },
}).annotate({ identifier: "HomeGalleryMessage" });
const componentCount = registryItems.filter(
  (item) => getRegistryGroup(item) === "Components",
).length;
const serviceCount = registryItems.filter(
  (item) => getRegistryGroup(item) === "Services",
).length;
const timezoneReferenceTime = new Date("2026-12-18T14:30:00Z");

export const HomeGallery = Html.component({
  name: "HomeGallery",
  props: Schema.Struct({ locale: DocsLocale }),
  model: Model,
  message: Message,
  restore: false,
}).make({
  init: ({ props: { locale } }) => ({
    seed: "krakstack",
    playlist: ["blue", "green", "purple"],
    document: richTextFromString(m.home_gallery_editor_sample({}, { locale })),
    date: "2026-12-18",
    time: "09:30",
    timezone: initialZone,
    color: "#2563eb",
    file: null,
    channel: initialChannel,
    url: "https://krakstack.net",
    count: 0,
    phone: Redacted.make(initialPhone.value),
    country: initialPhone.country,
  }),
  update: {
    SeedChanged: ($, { value }) => $.evolve({ seed: value }),
    PlaylistReversed: ($) =>
      $.evolve({ playlist: [...$.model.playlist].reverse() }),
    PlaylistReordered: ($, { items }) => $.evolve({ playlist: items }),
    DocumentChanged: ($, { value }) => $.evolve({ document: value }),
    DateChanged: ($, { value }) => $.evolve({ date: value }),
    TimeChanged: ($, { value }) => $.evolve({ time: value }),
    TimezoneChanged: ($, { value }) => $.evolve({ timezone: value }),
    ColorChanged: ($, { value }) => $.evolve({ color: value }),
    FileChanged: ($, { file }) => $.evolve({ file }),
    ChannelChanged: ($, { value }) => $.evolve({ channel: value }),
    UrlChanged: ($, { value }) => $.evolve({ url: value }),
    Incremented: ($) => $.evolve({ count: $.model.count + 25 }),
    Reset: ($) => $.evolve({ count: 0 }),
    PhoneChanged: ($, { phone, country }) => $.evolve({ phone, country }),
  },
  view: (h, model) => {
    const { locale } = h.props;
    const copy = { locale };
    const icon = (node: IconNode, size = 16) =>
      createLucideIcon(node)(h, { size });
    const tile = (
      item: string,
      title: string,
      glyph: IconNode,
      ...content: readonly View.Input<typeof Message.Type>[]
    ) => ({ item, title, glyph, content });
    const cards = [
      tile(
        "code-block",
        m.home_gallery_code({}, copy),
        SquareTerminal,
        h.div.class("dark").children(
          CodeBlock(h, {
            props: {
              locale,
              language: "ts",
              classes: {
                root: "not-prose overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] text-[var(--th-token)]",
                viewport:
                  "overflow-auto px-3 py-3 font-mono text-xs leading-relaxed [&_code]:whitespace-pre-wrap [&_code]:wrap-anywhere",
              },
              code: `import { StatsCard } from "@krak-stack/registry/stats-card/html";\n\nStatsCard(h, {\n  props: {\n    title: ${JSON.stringify(m.home_stats_components_title({}, copy))},\n    value: ${componentCount},\n  },\n})`,
            },
          }),
        ),
      ),
      tile(
        "identicon",
        m.home_gallery_identicon({}, copy),
        ScanFace,
        h.div
          .class(
            "border-foreground/10 bg-foreground/5 mb-4 flex min-h-24 flex-wrap items-center justify-center gap-3 rounded-xl border p-3",
          )
          .children(
            Identicon(h, {
              key: "pixel",
              props: { seed: model.seed, variant: "pixel", size: 52 },
            }),
            Identicon(h, {
              key: "bot",
              props: {
                seed: model.seed,
                variant: "bot",
                size: 52,
                animated: true,
                label: m.home_gallery_identicon({}, copy),
              },
            }),
            Identicon(h, {
              key: "rings",
              props: { seed: model.seed, variant: "rings", size: 52 },
            }),
          ),
        h.label
          .class("grid gap-1.5 text-xs font-medium")
          .children(
            m.home_gallery_seed({}, copy),
            Input(h, {
              props: { value: model.seed },
              onUpdate: Message.SeedChanged,
            }).attr("maxlength", "64"),
          ),
      ),
      tile(
        "animated-list",
        m.home_gallery_playlist({}, copy),
        ListMusic,
        AnimatedList(h, {
          props: {
            items: model.playlist.map((key) => ({
              key,
              label: tracks[key].title({}, copy),
            })),
            label: m.home_gallery_playlist({}, copy),
            itemClassName:
              "flex items-center gap-2 rounded-lg border bg-background p-2",
            locale,
          },
          onReorder: (items) =>
            Message.PlaylistReordered({
              items: items.map(({ key }) => key).filter(isTrack),
            }),
          renderItem: ({ key, label }) => [
            isTrack(key) &&
              h.span
                .class(
                  "grid size-7 shrink-0 place-items-center rounded-md",
                  tracks[key].classes,
                )
                .children(icon(Music2, 14)),
            h.span.class("min-w-0 flex-1 text-sm font-medium").children(label),
          ],
        }),
        Button(h, {
          size: "sm",
          variant: "outline",
          class: "mt-3",
          onPress: Message.PlaylistReversed(),
        }).children(m.interactions_reverse_items({}, copy)),
      ),
      tile(
        "rich-text-editor",
        m.home_gallery_editor({}, copy),
        TextQuote,
        RichTextEditor(h, {
          props: {
            label: m.home_gallery_editor({}, copy),
            locale,
            value: model.document,
            className: "[&_.tiptap]:h-40 [&_.tiptap]:overflow-y-auto",
          },
          onEmit: { Changed: Message.DocumentChanged },
        }),
      ),
      tile(
        "date-input",
        m.home_gallery_schedule({}, copy),
        CalendarDays,
        h.div.class("grid gap-3").children(
          DateInput(h, {
            props: {
              name: "gallery-date",
              locale,
              label: m.home_gallery_date({}, copy),
              value: model.date,
            },
            onEmit: { ValueChanged: Message.DateChanged },
          }),
          TimeInput(h, {
            props: {
              name: "gallery-time",
              locale,
              label: m.home_gallery_time({}, copy),
              value: model.time,
              minuteStep: 15,
            },
            onEmit: { ValueChanged: Message.TimeChanged },
          }),
        ),
      ),
      tile(
        "timezone-input",
        m.home_gallery_timezone({}, copy),
        Clock,
        TimezoneInput(h, {
          props: {
            label: m.new_components_timezone({}, copy),
            locale,
            referenceTime: timezoneReferenceTime,
            comparisonTimeZone: "Europe/Paris",
            value: model.timezone,
          },
          onEmit: { ValueChanged: Message.TimezoneChanged },
        }),
      ),
      tile(
        "color-input",
        m.home_gallery_color({}, copy),
        Palette,
        h.div
          .attr("aria-hidden", "true")
          .class(
            "mb-3 flex h-24 items-center justify-center rounded-xl border border-black/5",
          )
          .style({ backgroundColor: model.color })
          .children(
            h.span
              .class(
                "grid size-14 place-items-center rounded-xl bg-white text-slate-900 shadow-sm",
              )
              .children(h.span.class("krakstack-mark size-8")),
          ),
        h.div.class("flex flex-wrap items-center gap-2").children(
          swatches.map((value) =>
            Button(h, {
              size: "icon",
              variant: "ghost",
              class:
                "focus-visible:ring-ring size-8 rounded-full border-black/10 text-white focus-visible:ring-2 focus-visible:ring-offset-2",
              onPress: Message.ColorChanged({ value }),
            })
              .key(value)
              .attrs({
                "aria-label": m.home_gallery_use_color({ color: value }, copy),
                "aria-pressed": value === model.color ? "true" : "false",
              })
              .style({ backgroundColor: value })
              .children(value === model.color && icon(Check)),
          ),
          ColorInput(h, {
            props: {
              "aria-label": m.home_gallery_color({}, copy),
              locale,
              className: "min-w-28 flex-1",
              value: model.color,
            },
            onEmit: { ValueChanged: Message.ColorChanged },
          }),
        ),
      ),
      tile(
        "file-input",
        m.home_gallery_files({}, copy),
        FileUp,
        FileInput(h, {
          props: {
            id: "gallery-file",
            name: "gallery-file",
            title: m.home_gallery_files({}, copy),
            locale,
            file: model.file ? Redacted.value(model.file) : undefined,
          },
          onEmit: {
            Change: Message.FileChanged,
            Clear: () => Message.FileChanged({ file: null }),
            FilesChange: () => undefined,
            Blur: () => undefined,
          },
        }),
        h.p
          .class("text-muted-foreground mt-3 text-xs")
          .children(m.home_gallery_files_description({}, copy)),
      ),
      tile(
        "choice-cards",
        m.home_gallery_choice_cards({}, copy),
        MessageSquare,
        ChoiceCards(h, {
          props: {
            mode: "single",
            name: "gallery-channel",
            label: m.new_components_primary_channel({}, copy),
            options: channelOptions().map((option) => ({
              ...option,
              icon: option.icon === "mail" ? Mail : MessageSquare,
            })),
            value: model.channel,
            classes: { grid: "grid gap-2" },
          },
          onEmit: {
            SingleChanged: Message.ChannelChanged,
            MultipleChanged: () => undefined,
            Blurred: () => undefined,
          },
        }),
      ),
      tile(
        "qr-code",
        m.home_gallery_qr({}, copy),
        QrCode,
        h.div
          .class(
            "border-foreground/10 bg-foreground/5 mb-4 grid min-h-36 place-items-center rounded-xl border",
          )
          .children(
            QRCode(h, {
              props: {
                value: model.url,
                label: m.qr_code_preview_label({}, copy),
                size: 112,
                className: "rounded-lg ring-1 ring-black/10",
              },
            }),
          ),
        h.label
          .class("grid gap-1.5 text-xs font-medium")
          .children(
            m.qr_code_preview_url({}, copy),
            Input(h, {
              props: { value: model.url },
              onUpdate: Message.UrlChanged,
            }).attrs({ type: "url", maxlength: "160" }),
          ),
      ),
      tile(
        "animated-number",
        m.home_gallery_counter({}, copy),
        Sparkles,
        h.div
          .attr("aria-live", "polite")
          .class(
            "border-foreground/10 bg-foreground/5 mb-3 rounded-xl border p-3 text-center",
          )
          .children(
            AnimatedNumber(h, {
              props: {
                value: model.count,
                className: "text-4xl font-semibold tracking-tight tabular-nums",
              },
            }),
          ),
        h.div
          .class("flex flex-wrap gap-2")
          .children(
            Button(h, {
              size: "sm",
              variant: "outline",
              onPress: Message.Incremented(),
            }).children(m.home_gallery_counter_increment({}, copy)),
            Button(h, {
              size: "sm",
              variant: "ghost",
              onPress: Message.Reset(),
            }).children(m.interactions_reset({}, copy)),
          ),
      ),
      tile(
        "phone-number-input",
        m.home_gallery_phone_number({}, copy),
        Phone,
        PhoneNumberInput(h, {
          props: {
            value: Redacted.value(model.phone),
            country: model.country,
            locale,
          },
          onEmit: {
            ValueChanged: ({ value, country }) =>
              Message.PhoneChanged({ phone: value, country }),
          },
        }),
      ),
      tile(
        "stats-card",
        m.home_registry_totals({}, copy),
        Layers3,
        StatsCardGroup(h, {
          slots: {
            content: [
              {
                title: m.home_stats_components_title({}, copy),
                value: componentCount,
                glyph: Blocks,
              },
              {
                title: m.home_stats_services_title({}, copy),
                value: serviceCount,
                glyph: Database,
              },
              {
                title: m.home_stats_total_title({}, copy),
                value: registryItems.length,
                glyph: Layers3,
              },
            ].map(({ title, value, glyph }) =>
              StatsCard(h, {
                key: title,
                props: { title, value, size: "sm" },
                slots: { icon: icon(glyph) },
              }),
            ),
          },
        }),
      ),
    ];
    return h.section
      .attrs({
        "data-home-gallery": "",
        "aria-label": m.home_previews_title({}, copy),
      })
      .class("relative scroll-mt-24 pb-6")
      .children(
        h.div.class("[columns:15rem_4] gap-4 space-y-4").children(
          cards.map(({ item, title, glyph, content }, index) =>
            h.article
              .key(item)
              .class(
                "bg-card text-card-foreground relative min-w-0 break-inside-avoid rounded-2xl border p-4 shadow-sm has-[:focus-visible]:z-10 sm:p-5",
                tileTints[index % tileTints.length],
              )
              .children(
                h.div
                  .class("mb-4 flex items-center justify-between gap-3")
                  .children(
                    h.h3
                      .class("flex items-center gap-2.5 text-sm font-semibold")
                      .children(
                        h.span
                          .class(
                            "bg-foreground/5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                          )
                          .children(icon(glyph)),
                        title,
                      ),
                    h.a
                      .attrs({
                        href: localizeHref(`/docs/${item}`, copy),
                        "aria-label": m.home_demo_view_docs({ title }, copy),
                      })
                      .class(
                        "text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg",
                      )
                      .children(icon(ArrowUpRight)),
                  ),
                ...content,
              ),
          ),
        ),
        h.div
          .attr("aria-hidden", "true")
          .class(
            "from-background via-background/50 pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-linear-to-t to-transparent sm:h-64 lg:h-80",
          ),
      );
  },
});
