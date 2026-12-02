import type { Html } from "effect/ui/html";
import {
  Check as check,
  ChevronLeft as chevronLeft,
  ChevronRight as chevronRight,
  ChevronsLeft as chevronsLeft,
  ChevronsRight as chevronsRight,
  Copy as copy,
  Eye as eye,
  EyeOff as eyeOff,
  Image as image,
  LoaderCircle as loaderCircle,
  Mail as mail,
  Paperclip as paperclip,
  RotateCcw as rotateCcw,
  TriangleAlert as triangleAlert,
  X as x,
  type IconNode,
} from "lucide";

export type LucideIconProps = {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  className?: string | undefined;
};

export const createLucideIcon =
  (icon: IconNode) =>
  <Msg>(
    h: Html.H<Msg>,
    {
      size = 24,
      color = "currentColor",
      strokeWidth = 2,
      className,
    }: LucideIconProps = {},
  ) =>
    h.svg
      .attrs({
        class: className,
        width: String(size),
        height: String(size),
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        "stroke-width": String(strokeWidth),
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
      })
      .children(
        ...icon.map(([tag, attributes]) => {
          const attrs: Record<string, string> = Object.fromEntries(
            Object.entries(attributes).flatMap(([name, value]) =>
              value === undefined ? [] : [[name, String(value)]],
            ),
          );
          switch (tag) {
            case "path":
              return h.path.attrs(attrs);
            case "circle":
              return h.circle.attrs(attrs);
            case "ellipse":
              return h.ellipse.attrs(attrs);
            case "line":
              return h.line.attrs(attrs);
            case "polyline":
              return h.polyline.attrs(attrs);
            case "polygon":
              return h.polygon.attrs(attrs);
            case "rect":
              return h.rect.attrs(attrs);
            default:
              throw new Error(`Unsupported Lucide SVG element: ${tag}`);
          }
        }),
      );

export const Check = createLucideIcon(check);
export const ChevronLeft = createLucideIcon(chevronLeft);
export const ChevronRight = createLucideIcon(chevronRight);
export const ChevronsLeft = createLucideIcon(chevronsLeft);
export const ChevronsRight = createLucideIcon(chevronsRight);
export const Copy = createLucideIcon(copy);
export const Eye = createLucideIcon(eye);
export const EyeOff = createLucideIcon(eyeOff);
export const Image = createLucideIcon(image);
export const LoaderCircle = createLucideIcon(loaderCircle);
export const Mail = createLucideIcon(mail);
export const Paperclip = createLucideIcon(paperclip);
export const RotateCcw = createLucideIcon(rotateCcw);
export const TriangleAlert = createLucideIcon(triangleAlert);
export const X = createLucideIcon(x);
