import { ExportButton } from "@krak-stack/registry/export-button/react";

export const ReportExport = () => (
  <ExportButton
    data={[
      { id: 1, count: 42 },
      { id: 2, count: 16 },
    ]}
    fileName="report"
    hideLabelOnMobile
  />
);
