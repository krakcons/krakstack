import { AnimatedNumber } from "@krak-stack/registry/animated-number/react";

export const Revenue = ({ total }: { total: number }) => (
  <p>
    Total revenue:{" "}
    <AnimatedNumber
      value={total}
      format={{ style: "currency", currency: "EUR" }}
      className="text-3xl font-semibold tabular-nums"
    />
  </p>
);
