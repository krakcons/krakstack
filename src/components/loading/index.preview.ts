import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

export const loadingPreviewClass = "grid gap-6 sm:grid-cols-2 sm:items-center";

export const loadingPreviewExamples = () =>
  [
    {
      key: "centered",
      frame: "bg-background/60 rounded-xl border border-dashed px-4 py-10",
      props: { variant: "centered", locale: getLocale() },
    },
    {
      key: "inline",
      frame: "bg-background/60 rounded-xl border p-4",
      props: { className: "justify-start", label: m.page_loading() },
    },
  ] as const;
