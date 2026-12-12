import type { IdenticonProps, IdenticonVariant } from "./schema";

const variants: readonly IdenticonVariant[] = [
  "geometric",
  "pixel",
  "rings",
  "user",
  "bot",
  "face",
];

export const identiconPreviewRows = variants.map((variant) => ({
  variant,
  examples: [
    "project-204",
    "project-391",
    "project-628",
    "project-705",
    "project-107",
    "project-826",
    "project-256",
    "project-932",
  ].map((seed): IdenticonProps => ({
    seed,
    variant,
    size: 40,
    animated: true,
  })),
}));
