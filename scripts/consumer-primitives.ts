import { posix } from "node:path";

// These source modules are app-owned. The site keeps local implementations
// for its own previews and for checking the interfaces used by KrakStack.
export const shadcnPrimitives = new Set([
  "alert",
  "alert-dialog",
  "attachment",
  "badge",
  "bubble",
  "button",
  "calendar",
  "card",
  "checkbox",
  "collapsible",
  "command",
  "dialog",
  "dropdown-menu",
  "empty",
  "field",
  "input",
  "input-group",
  "item",
  "label",
  "menubar",
  "message",
  "message-scroller",
  "popover",
  "scroll-area",
  "select",
  "separator",
  "sheet",
  "sidebar",
  "skeleton",
  "table",
  "tabs",
  "textarea",
  "toggle-group",
  "tooltip",
  "trace",
]);

export const isConsumerPrimitive = (path: string) =>
  path.startsWith("components/effectcn/") ||
  (path.startsWith("components/ui/") &&
    shadcnPrimitives.has(
      path.slice("components/ui/".length).replace(/\..*$/, ""),
    ));

const ts = new Bun.Transpiler({ loader: "ts" });
const tsx = new Bun.Transpiler({ loader: "tsx" });

export const scanSourceImports = (file: string, source: string) =>
  (file.endsWith("x") ? tsx : ts).scanImports(source).map(({ path }) => path);

export const consumerPrimitivesFromImports = (
  file: string,
  imports: readonly string[],
) =>
  imports.flatMap((path) => {
    const resolved = path.startsWith("@/")
      ? path.slice(2)
      : path.startsWith(".")
        ? posix.join(posix.dirname(file), path).replace(/^src\//, "")
        : path;
    const match =
      /^components\/(ui|effectcn)\/([a-z0-9-]+)(?:\.[jt]sx?)?$/.exec(resolved);
    if (!match || !isConsumerPrimitive(resolved)) return [];
    const [, directory, name] = match;
    return [directory === "effectcn" ? `@effectcn/${name}` : name];
  });

export const scanConsumerPrimitives = (file: string, source: string) =>
  consumerPrimitivesFromImports(file, scanSourceImports(file, source));
