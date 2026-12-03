import type { Html } from "effect/ui/html";
import { AnimatedNumber } from "@krak-stack/registry/animated-number/html";

export const total = <Msg>(h: Html.H<Msg>, value: number) =>
  AnimatedNumber(h, {
    props: { value, format: { style: "currency", currency: "EUR" } },
  });
