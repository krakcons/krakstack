import { AccessTable } from "./react";
import { example } from "./index.preview";

export const Preview = ({ locale }: { locale: "en" | "fr" }) => (
  <AccessTable {...example(locale)} />
);
