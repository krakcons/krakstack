import { Button as KitButton } from "effect/ui/kit";
import type { ButtonProps } from "./index";
import "./styles.css";

export const Button = <Msg, R = never>(
  h: Parameters<typeof KitButton<Msg, R>>[0],
  options?: Parameters<typeof KitButton<Msg, R>>[1] & ButtonProps,
) => {
  const button = KitButton<Msg, R>(h, options)
    .class("krak-button", options?.className)
    .attr("data-krak-button", options?.variant ?? "primary")
    .attr("data-size", options?.size ?? "default");
  return options?.style ? button.style(options.style) : button;
};
