import { icons } from "lucide";

await import("@krak-stack/registry");
await import("@krak-stack/registry/assets/client");
await import("@lucas-barake/effect-form-react");
await import("@krak-stack/registry/effect-form/react");

const renderers = await import("@krak-stack/registry/lucide-effect");
const missing = Object.keys(icons).filter(
  (name) => typeof Reflect.get(renderers, name) !== "function",
);

if (missing.length > 0) {
  throw new Error(`Missing Lucide icon exports: ${missing.join(", ")}`);
}
