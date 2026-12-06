import type { CounterProps } from "./schema";

export const counterPreviewExamples: ReadonlyArray<{
  key: string;
  props: CounterProps;
}> = [
  { key: "default", props: { counterId: "default" } },
  {
    key: "custom-start",
    props: { counterId: "custom-start", initialCount: 5 },
  },
];
