import { Effect, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import * as m from "@/paraglide/messages";
import { ExampleScope, ListExamples } from "../index";

const Message = UiSchema.TaggedEnum({ Retry: {} });
const Retry = Command.make("Example/Retry", { args: ExampleScope }, (scope) =>
  ListExamples.invalidate(scope).pipe(Effect.as(Component.noop)),
);

const options = {
  name: "ExampleTable",
  props: ExampleScope,
  model: Schema.Struct({}).annotate({ identifier: "ExampleTableModel" }),
  message: Message,
  queries: {
    examples: {
      query: ListExamples,
      args: ({ props }: { props: typeof ExampleScope.Type }) => props,
      dropPrevious: true,
      restore: false,
    },
  },
  restore: false,
} as const;

export const ExampleTable = Html.component(options).make({
  init: () => ({}),
  update: ($) => $.run(Retry.make($.props)),
  view: (h) => {
    const result = h.queries.examples;
    if (AsyncResult.isInitial(result)) {
      return h.p.attr("role", "status").children(m.agent_example_loading());
    }
    if (AsyncResult.isFailure(result)) {
      return h.div.children(
        h.p.attr("role", "alert").children(m.agent_example_load_failed()),
        Button(h, { onPress: Message.Retry() }).children(
          m.agent_example_retry(),
        ),
      );
    }
    if (result.value.length === 0) {
      return h.p.children(m.agent_example_empty());
    }
    return h.table
      .class("w-full text-left")
      .children(
        h.thead.children(
          h.tr.children(
            h.th.attr("scope", "col").children(m.agent_example_name()),
            h.th.attr("scope", "col").children(m.agent_example_status()),
          ),
        ),
        h.tbody.children(
          result.value.map((example) =>
            h.tr
              .key(example.id)
              .children(
                h.td.children(example.name),
                h.td.children(
                  example.active
                    ? m.agent_example_active()
                    : m.agent_example_inactive(),
                ),
              ),
          ),
        ),
      );
  },
});
