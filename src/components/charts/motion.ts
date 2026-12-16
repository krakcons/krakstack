import { motion } from "@tanstack/charts/motion";
import { motionLite } from "@tanstack/charts/motion/lite";

export const standardChartMotion = motion({
  initial: true,
  transition: { type: "tween", duration: 240, easing: "ease-out" },
  respectReducedMotion: true,
});

export const springChartMotion = motion({
  initial: true,
  transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
  respectReducedMotion: true,
});

export const liteChartMotion = motionLite({
  duration: 240,
  easing: "ease-out",
  respectReducedMotion: true,
});
