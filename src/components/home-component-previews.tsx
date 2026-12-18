import {
  channelOptions,
  initialChannel,
} from "@/components/choice-cards/index.preview";
import { initialPhone } from "@/components/phone-number-input/index.preview";
import { initialZone } from "@/components/timezone-input/index.preview";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getRegistryDocsSlug,
  getRegistryGroup,
  registryItems,
} from "@/lib/registry";
import { richTextFromString } from "@/lib/rich-text/model";
import { cn } from "@/lib/utils";
import { m } from "@/paraglide/messages";
import { getLocale, localizeHref } from "@/paraglide/runtime";
import { AnimatedList } from "@krak-stack/registry/animated-list/react";
import { AnimatedNumber } from "@krak-stack/registry/animated-number/react";
import { ChoiceCards } from "@krak-stack/registry/choice-cards/react";
import { CodeBlock } from "@krak-stack/registry/code-block/react";
import { ColorInput } from "@krak-stack/registry/color-input/react";
import { DateInput } from "@krak-stack/registry/date-input/react";
import { FileInput } from "@krak-stack/registry/file-input/react";
import { Identicon } from "@krak-stack/registry/identicon/react";
import {
  PhoneNumberInput,
  type PhoneNumberInputProps,
} from "@krak-stack/registry/phone-number-input/react";
import { QRCode } from "@krak-stack/registry/qr-code/react";
import {
  RichTextContent,
  RichTextEditor,
} from "@krak-stack/registry/rich-text-editor/react";
import {
  StatsCard,
  StatsCardGroup,
} from "@krak-stack/registry/stats-card/react";
import { TimeInput } from "@krak-stack/registry/time-input/react";
import { TimezoneInput } from "@krak-stack/registry/timezone-input/react";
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
} from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { RegistryReactProviders } from "@/components/registry-previews/react-providers";

const swatches = ["#2563eb", "#7c3aed", "#047857", "#c2410c"];
const tileTints = [
  "bg-sky-50 dark:bg-sky-950/35",
  "bg-violet-50 dark:bg-violet-950/35",
  "bg-amber-50 dark:bg-amber-950/35",
  "bg-emerald-50 dark:bg-emerald-950/35",
  "bg-rose-50 dark:bg-rose-950/35",
];
const TileTint = createContext<string | undefined>(undefined);
const componentCount = registryItems.filter(
  (item) => getRegistryGroup(item) === "Components",
).length;
const serviceCount = registryItems.filter(
  (item) => getRegistryGroup(item) === "Services",
).length;

const GalleryTile = ({
  title,
  item,
  icon,
  className,
  children,
}: {
  title: string;
  item: string;
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <article
    className={cn(
      "bg-card text-card-foreground relative min-w-0 break-inside-avoid rounded-2xl border p-4 shadow-sm has-[:focus-visible]:z-10 sm:p-5",
      useContext(TileTint),
      className,
    )}
  >
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2.5 text-sm font-semibold">
        <span
          aria-hidden="true"
          className="bg-foreground/5 flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4"
        >
          {icon}
        </span>
        {title}
      </h3>
      <a
        href={localizeHref(`/docs/${getRegistryDocsSlug(item)}`)}
        aria-label={m.home_demo_view_docs({ title })}
        className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg"
      >
        <ArrowUpRight aria-hidden="true" className="size-4" />
      </a>
    </div>
    {children}
  </article>
);

const CodePreview = () => (
  <GalleryTile
    title={m.home_gallery_code()}
    item="code-block"
    icon={<SquareTerminal />}
  >
    <div className="dark">
      <CodeBlock
        language="tsx"
        classes={{
          root: "not-prose overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] text-[var(--th-token)]",
          viewport:
            "overflow-auto px-3 py-3 font-mono text-xs leading-relaxed [&_code]:whitespace-pre-wrap [&_code]:wrap-anywhere",
        }}
        code={`import { StatsCard } from "@krak-stack/registry/stats-card/react";\nimport { Blocks } from "lucide-react";\n\n<StatsCard\n  title=${JSON.stringify(m.home_stats_components_title())}\n  value={${componentCount}}\n  icon={<Blocks />}\n/>`}
      />
    </div>
  </GalleryTile>
);

const FilePreview = () => {
  const [file, setFile] = useState<File>();
  return (
    <GalleryTile
      title={m.home_gallery_files()}
      item="file-input"
      icon={<FileUp />}
      className="[&_input[type=file]]:size-px"
    >
      <FileInput
        id="gallery-file"
        name="gallery-file"
        title={m.home_gallery_files()}
        file={file}
        onChange={setFile}
        onClear={() => setFile(undefined)}
      />
      <p className="text-muted-foreground mt-3 text-xs">
        {m.home_gallery_files_description()}
      </p>
    </GalleryTile>
  );
};

const EditorPreview = () => {
  const [value, setValue] = useState(() =>
    richTextFromString(m.home_gallery_editor_sample()),
  );
  return (
    <GalleryTile
      title={m.home_gallery_editor()}
      item="rich-text-editor"
      icon={<TextQuote />}
    >
      <div className="group/editor relative">
        <RichTextEditor
          label={m.home_gallery_editor()}
          value={value}
          onChange={setValue}
          contentStyle={{ height: "10rem", overflowY: "auto" }}
        />
        <div className="pointer-events-none absolute inset-x-px bottom-px h-40 overflow-hidden px-4 py-3 text-sm leading-relaxed group-has-[.tiptap]/editor:hidden">
          <RichTextContent value={value} />
        </div>
      </div>
    </GalleryTile>
  );
};

const SchedulePreview = () => {
  const [date, setDate] = useState("2026-12-18");
  const [time, setTime] = useState("09:30");
  return (
    <GalleryTile
      title={m.home_gallery_schedule()}
      item="date-input"
      icon={<CalendarDays />}
    >
      <div className="grid gap-3">
        <DateInput
          name="gallery-date"
          label={m.home_gallery_date()}
          value={date}
          onValueChange={setDate}
        />
        <TimeInput
          name="gallery-time"
          label={m.home_gallery_time()}
          value={time}
          onValueChange={setTime}
          minuteStep={15}
        />
      </div>
    </GalleryTile>
  );
};

const ColorPreview = () => {
  const [color, setColor] = useState("#2563eb");
  return (
    <GalleryTile
      title={m.home_gallery_color()}
      item="color-input"
      icon={<Palette />}
    >
      <div
        aria-hidden="true"
        className="mb-3 flex h-24 items-center justify-center rounded-xl border border-black/5"
        style={{ backgroundColor: color }}
      >
        <span className="grid size-14 place-items-center rounded-xl bg-white text-slate-900 shadow-sm">
          <span className="krakstack-mark size-8" />
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {swatches.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={m.home_gallery_use_color({ color: swatch })}
            aria-pressed={color === swatch}
            className="focus-visible:ring-ring grid size-8 shrink-0 place-items-center rounded-full border border-black/10 text-white focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ backgroundColor: swatch }}
            onClick={() => setColor(swatch)}
          >
            {color === swatch && (
              <Check aria-hidden="true" className="size-4" />
            )}
          </button>
        ))}
        <ColorInput
          aria-label={m.home_gallery_color()}
          className="min-w-28 flex-1"
          value={color}
          onValueChange={setColor}
        />
      </div>
    </GalleryTile>
  );
};

const QRPreview = () => {
  const [url, setUrl] = useState("https://krakstack.net");
  return (
    <GalleryTile title={m.home_gallery_qr()} item="qr-code" icon={<QrCode />}>
      <div className="border-foreground/10 bg-foreground/5 mb-4 grid min-h-36 place-items-center rounded-xl border">
        <QRCode
          value={url}
          label={m.qr_code_preview_label()}
          size={112}
          className="rounded-lg ring-1 ring-black/10"
        />
      </div>
      <label className="grid gap-1.5 text-xs font-medium">
        {m.qr_code_preview_url()}
        <Input
          type="url"
          value={url}
          onChange={(event) => setUrl(event.currentTarget.value)}
          maxLength={160}
          className="bg-background text-foreground"
        />
      </label>
    </GalleryTile>
  );
};

const IdenticonPreview = () => {
  const [seed, setSeed] = useState("krakstack");
  return (
    <GalleryTile
      title={m.home_gallery_identicon()}
      item="identicon"
      icon={<ScanFace />}
    >
      <div className="border-foreground/10 bg-foreground/5 mb-4 flex min-h-24 flex-wrap items-center justify-center gap-3 rounded-xl border p-3">
        <Identicon seed={seed} variant="pixel" size={52} />
        <Identicon
          seed={seed}
          variant="bot"
          size={52}
          animated
          label={m.home_gallery_identicon()}
        />
        <Identicon seed={seed} variant="rings" size={52} />
      </div>
      <label className="grid gap-1.5 text-xs font-medium">
        {m.home_gallery_seed()}
        <Input
          value={seed}
          onChange={(event) => setSeed(event.currentTarget.value)}
          maxLength={64}
          className="bg-background text-foreground"
        />
      </label>
    </GalleryTile>
  );
};

const tracks = [
  {
    id: "blue",
    title: m.home_gallery_track_blue,
    classes: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  },
  {
    id: "green",
    title: m.home_gallery_track_green,
    classes: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  {
    id: "purple",
    title: m.home_gallery_track_purple,
    classes: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  },
];

const PlaylistPreview = () => {
  const [playlist, setPlaylist] = useState(tracks);
  return (
    <GalleryTile
      title={m.home_gallery_playlist()}
      item="animated-list"
      icon={<ListMusic />}
    >
      <AnimatedList
        items={playlist}
        getKey={(track) => track.id}
        getItemLabel={(track) => track.title()}
        label={m.home_gallery_playlist()}
        itemClassName="flex items-center gap-2 rounded-lg border bg-background p-2"
        onReorder={setPlaylist}
      >
        {({ title, classes }) => (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-md",
                classes,
              )}
            >
              <Music2 className="size-3.5" />
            </span>
            <span className="min-w-0 flex-1 text-sm font-medium">
              {title()}
            </span>
          </>
        )}
      </AnimatedList>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="mt-3"
        onClick={() => setPlaylist((current) => [...current].reverse())}
      >
        {m.interactions_reverse_items()}
      </Button>
    </GalleryTile>
  );
};

const CounterPreview = () => {
  const [count, setCount] = useState(0);
  return (
    <GalleryTile
      title={m.home_gallery_counter()}
      item="animated-number"
      icon={<Sparkles />}
    >
      <div
        className="border-foreground/10 bg-foreground/5 mb-3 rounded-xl border p-3 text-center"
        aria-live="polite"
      >
        <AnimatedNumber
          value={count}
          className="text-4xl font-semibold tracking-tight tabular-nums"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setCount((current) => current + 25)}
        >
          {m.home_gallery_counter_increment()}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setCount(0)}
        >
          {m.interactions_reset()}
        </Button>
      </div>
    </GalleryTile>
  );
};

const ChoiceCardsPreview = () => {
  const [channel, setChannel] = useState(initialChannel);
  return (
    <GalleryTile
      title={m.home_gallery_choice_cards()}
      item="choice-cards"
      icon={<MessageSquare />}
    >
      <ChoiceCards
        mode="single"
        name="gallery-channel"
        label={m.new_components_primary_channel()}
        options={channelOptions().map((option) => ({
          ...option,
          icon: option.icon === "mail" ? <Mail /> : <MessageSquare />,
        }))}
        value={channel}
        onValueChange={setChannel}
        classes={{ grid: "grid gap-2" }}
      />
    </GalleryTile>
  );
};

const PhoneNumberPreview = () => {
  const [number, setNumber] = useState<string>(initialPhone.value);
  const [country, setCountry] = useState<PhoneNumberInputProps["country"]>(
    initialPhone.country,
  );
  return (
    <GalleryTile
      title={m.home_gallery_phone_number()}
      item="phone-number-input"
      icon={<Phone />}
    >
      <PhoneNumberInput
        value={number}
        onValueChange={setNumber}
        country={country}
        onCountryChange={setCountry}
        locale={getLocale()}
      />
    </GalleryTile>
  );
};

const timezonePreviewReference = new Date("2026-12-18T14:30:00Z");

const TimezonePreview = () => {
  const [timezone, setTimezone] = useState<string | null>(initialZone);
  return (
    <GalleryTile
      title={m.home_gallery_timezone()}
      item="timezone-input"
      icon={<Clock />}
    >
      <TimezoneInput
        label={m.new_components_timezone()}
        locale={getLocale()}
        referenceTime={timezonePreviewReference}
        comparisonTimeZone="Europe/Paris"
        value={timezone}
        onValueChange={setTimezone}
      />
    </GalleryTile>
  );
};

const RegistryStats = () => (
  <GalleryTile
    title={m.home_registry_totals()}
    item="stats-card"
    icon={<Layers3 />}
  >
    <StatsCardGroup>
      <StatsCard
        size="sm"
        title={m.home_stats_components_title()}
        value={componentCount}
        icon={<Blocks aria-hidden="true" />}
      />
      <StatsCard
        size="sm"
        title={m.home_stats_services_title()}
        value={serviceCount}
        icon={<Database aria-hidden="true" />}
      />
      <StatsCard
        size="sm"
        title={m.home_stats_total_title()}
        value={registryItems.length}
        icon={<Layers3 aria-hidden="true" />}
      />
    </StatsCardGroup>
  </GalleryTile>
);

const galleryPreviews = [
  CodePreview,
  IdenticonPreview,
  PlaylistPreview,
  EditorPreview,
  SchedulePreview,
  TimezonePreview,
  ColorPreview,
  FilePreview,
  ChoiceCardsPreview,
  QRPreview,
  CounterPreview,
  PhoneNumberPreview,
  RegistryStats,
];

const galleryTints = galleryPreviews.map(
  (_, index) => tileTints[index % tileTints.length],
);

export const HomeComponentPreviews = ({
  tints,
}: {
  tints: readonly string[];
}) => (
  <section
    data-home-gallery=""
    aria-label={m.home_previews_title()}
    className="relative scroll-mt-24 pb-6"
  >
    <div className="[columns:15rem_4] gap-4 space-y-4">
      {galleryPreviews.map((Preview, index) => (
        <TileTint key={Preview.name} value={tints[index]}>
          <Preview />
        </TileTint>
      ))}
    </div>
    <div
      aria-hidden="true"
      className="from-background via-background/50 pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-linear-to-t to-transparent sm:h-64 lg:h-80"
    />
  </section>
);

export const HomeGallery = ({ locale }: { locale: "en" | "fr" }) => (
  <RegistryReactProviders locale={locale}>
    <HomeComponentPreviews tints={galleryTints} />
  </RegistryReactProviders>
);
