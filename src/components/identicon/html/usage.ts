import { Identicon } from "@krak-stack/registry/identicon/html";
import type { Html } from "effect/ui/html";

export const profileIdenticon = <Msg>(h: Html.H<Msg>, userId: string) =>
  Identicon(h, {
    props: { seed: userId, variant: "face", size: 32, animated: true },
  });
