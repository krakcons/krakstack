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
  "tooltip",
  "trace",
]);

export const isConsumerPrimitive = (path: string) =>
  path.startsWith("components/effectcn/") ||
  (path.startsWith("components/ui/") &&
    shadcnPrimitives.has(path.slice("components/ui/".length).replace(/\..*$/, "")));
