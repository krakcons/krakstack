/** @jsxImportSource solid-js */
import type { MessageLog } from "@effect/ui";
import { createSignal, Show } from "solid-js";
import { render } from "solid-js/web";
import { m } from "../../dist/paraglide/messages.js";
import { counterDemoProps } from "../components/counter/index.ts";
import { SolidCounter } from "../components/counter/index.solid.tsx";

const SolidCounterDemo = (props: {
  readonly messageLog: MessageLog.MessageLog | undefined;
}) => {
  const [visible, setVisible] = createSignal(true);
  const options = {
    locale: document.documentElement.lang === "fr" ? "fr" : "en",
  } as const;

  return (
    <>
      <Show when={visible()}>
        <SolidCounter
          {...counterDemoProps}
          label={m.adapter_counter_title({}, options)}
          messageLog={props.messageLog}
        />
      </Show>
      <button
        class="btn"
        type="button"
        data-variant="outline"
        data-size="sm"
        onClick={() => setVisible((value) => !value)}
      >
        {visible()
          ? m.adapter_counter_unmount({}, options)
          : m.adapter_counter_mount({}, options)}
      </button>
    </>
  );
};

export const mountSolidCounter = (
  target: HTMLElement,
  messageLog: MessageLog.MessageLog | undefined,
) => render(() => <SolidCounterDemo messageLog={messageLog} />, target);
