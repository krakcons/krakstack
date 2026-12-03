import { Effect, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale, localizeHref } from "@/paraglide/runtime";
import { UnsavedChangesGuard, shouldBlockNavigation } from "./html";

const Message = UiSchema.TaggedEnum({
  Edit: { value: Schema.String },
  Save: {},
  TryLeaving: {},
  Stay: {},
  Proceed: {},
});
const Navigate = Command.make("UnsavedChangesGuardPreview/Navigate", {}, () =>
  Effect.sync(() => {
    window.location.assign(localizeHref("/docs"));
    return Component.noop;
  }),
);

export const Preview = Html.component({
  name: "UnsavedChangesGuardPreview",
  model: Schema.Struct({
    draft: Schema.String,
    saved: Schema.String,
    blocked: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ draft: "KrakStack", saved: "KrakStack", blocked: false }),
  update: {
    Edit: ($, { value }) => $.evolve({ draft: value }),
    Save: ($) => $.evolve({ saved: $.model.draft }),
    TryLeaving: ($) =>
      shouldBlockNavigation({ dirty: $.model.saved !== $.model.draft })
        ? $.evolve({ blocked: true })
        : $.run(Navigate.make({})),
    Stay: ($) => $.evolve({ blocked: false }),
    Proceed: ($) =>
      $.evolve({ blocked: false, saved: $.model.draft }).run(Navigate.make({})),
  },
  view: (h, model) => {
    const dirty = model.draft !== model.saved;
    return h.div.class("grid max-w-lg gap-4").children(
      UnsavedChangesGuard(h, {
        props: {
          dirty,
          locale: getLocale(),
          transitionId: model.blocked ? "docs" : undefined,
        },
        onEmit: {
          Stay: () => Message.Stay(),
          Proceed: () => Message.Proceed(),
        },
      }),
      h.label
        .attr("for", h.id("project"))
        .children(m.interactions_project_name()),
      h.input
        .attrs({ id: h.id("project"), type: "text" })
        .class("rounded-md border border-input bg-transparent px-3 py-2")
        .value(model.draft)
        .on("input", ({ value }) => Message.Edit({ value })),
      h.div.class("flex flex-wrap items-center gap-4").children(
        Button(h, {
          props: { type: "button", disabled: !dirty },
          onPress: Message.Save(),
        }).children(m.interactions_save_locally()),
        h.a
          .class(buttonVariants({ variant: "link" }))
          .attr("href", localizeHref("/docs"))
          .on("click", Message.TryLeaving(), { preventDefault: true })
          .children(m.interactions_try_leaving()),
      ),
      h.p
        .attr("role", "status")
        .class("text-muted-foreground text-sm")
        .children(dirty ? m.interactions_unsaved() : m.interactions_saved()),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_guard_help()),
    );
  },
});
