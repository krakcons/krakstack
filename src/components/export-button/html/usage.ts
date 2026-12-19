import type { Html } from "effect/ui/html";
import { ExportButton } from "@krak-stack/registry/export-button/html";

export const reportExport = <Msg>(h: Html.H<Msg>) =>
  ExportButton(h, {
    props: {
      data: [
        { id: 1, count: 42 },
        { id: 2, count: 16 },
      ],
      fileName: "report",
      hideLabelOnMobile: true,
    },
  });
