import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Loading } from "./html";
import { loadingPreviewClass, loadingPreviewExamples } from "./index.preview";

export const Preview = Html.component({
  name: "LoadingPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div
      .class(loadingPreviewClass)
      .children(
        ...loadingPreviewExamples().map(({ key, frame, props }) =>
          h.div.class(frame).children(Loading(h, { key, props })),
        ),
      ),
});
