import { Button as KitButton } from "@effect/ui-kit";
import { webButtonStyles, type ButtonProps } from "./index";
import "./states.css";

export const Button = <Msg, R = never>(
  h: Parameters<typeof KitButton<Msg, R>>[0],
  options?: Parameters<typeof KitButton<Msg, R>>[1] & ButtonProps,
) =>
  KitButton<Msg, R>(h, options)
    .attr("data-krak-button", options?.variant ?? "primary")
    .style(webButtonStyles(options));
