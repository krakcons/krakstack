import { expect, it } from "@effect/vitest";
import { scanConsumerPrimitives } from "./consumer-primitives";

it("finds app-provided primitives without classifying KrakStack modules as shadcn", () => {
  expect(
    scanConsumerPrimitives(
      "src/components/example/react.tsx",
      `
      import { Button } from "../ui/button";
      import { DataTable } from "@/components/ui/data-table";
      export { Input } from "@/components/effectcn/input";
      // import { Dialog } from "@/components/ui/dialog";
      `,
    ),
  ).toEqual(["button", "@effectcn/input"]);
});
