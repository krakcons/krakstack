import { useNumberTransition } from "@/lib/krakmotion";

export const AnimatedTotal = ({ total }: { total: number }) =>
  String(Math.round(useNumberTransition(total, 200)));
