import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { Loading } from "./react";

export const Preview = () => {
  return (
    <div className="grid gap-6 sm:grid-cols-2 sm:items-center">
      <div className="bg-background/60 rounded-xl border border-dashed px-4 py-10">
        <Loading variant="centered" locale={getLocale()} />
      </div>
      <div className="bg-background/60 rounded-xl border p-4">
        <Loading className="justify-start" label={m.page_loading()} />
      </div>
    </div>
  );
};
