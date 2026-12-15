import { Component, View } from "effect/ui";
import { useMemo } from "react";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { React } from "@/lib/effect-ui-adapter/react";
import { animatedNumberBehaviours, animatedNumberOptions } from "../index";
import type { AnimatedNumberProps } from "../schema";

export type { AnimatedNumberProps } from "../schema";

const Model = Component.define(animatedNumberOptions).make({
  ...animatedNumberBehaviours,
  view: () => View.text(""),
});

/** Assistive technology receives the target, not a stream of intermediate values. */
export const AnimatedNumber = ({
  value,
  duration = 350,
  format,
  locale: override,
  className,
}: AnimatedNumberProps) => {
  const locale = useKrakstackLocale(override);
  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, format),
    [locale, format],
  );
  const {
    model: { displayed },
  } = React.useView(Model, { value, duration });
  return (
    <span data-slot="animated-number" className={className}>
      <span className="sr-only">{formatter.format(value)}</span>
      <span aria-hidden="true">{formatter.format(displayed)}</span>
    </span>
  );
};
