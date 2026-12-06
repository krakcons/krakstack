import { QRCode } from "@krak-stack/registry/qr-code/html";
import type { Html } from "effect/ui/html";

export const example = <Msg>(h: Html.H<Msg>, url: string, label: string) =>
  QRCode(h, { props: { value: url, label } });
