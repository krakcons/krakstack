import { Effect } from "effect";
import { KrakstackProvider } from "@/components/krakstack-provider/react";
import { getLocale } from "@/paraglide/runtime";
import { saveDemoCount } from "./index";
import { counterPreviewExamples } from "./index.preview";
import { Counter } from "./react";

export const Preview = () => (
  <KrakstackProvider locale={getLocale()}>
    <div className="flex flex-wrap gap-6">
      {counterPreviewExamples.map(({ key, props }) => (
        <Counter
          key={key}
          {...props}
          onSave={(args) => Effect.runPromise(saveDemoCount(args))}
        />
      ))}
    </div>
  </KrakstackProvider>
);
