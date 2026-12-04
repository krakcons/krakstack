import type { Html } from "effect/ui/html";
import {
  CircleCheck as circleCheck,
  Clock as clock,
  Minus as minus,
  ArrowDown as arrowDown,
  ArrowUp as arrowUp,
  ListFilter as listFilter,
  Check as check,
  ChevronLeft as chevronLeft,
  ChevronDown as chevronDown,
  ChevronRight as chevronRight,
  ChevronsLeft as chevronsLeft,
  ChevronsRight as chevronsRight,
  ChevronsUpDown as chevronsUpDown,
  Copy as copy,
  Download as download,
  Eye as eye,
  EyeOff as eyeOff,
  Ellipsis as ellipsis,
  FileJson as fileJson,
  FileText as fileText,
  GripVertical as gripVertical,
  Image as image,
  LayoutGrid as layoutGrid,
  LoaderCircle as loaderCircle,
  Mail as mail,
  Paperclip as paperclip,
  RefreshCw as refreshCw,
  RotateCcw as rotateCcw,
  Rows3 as rows3,
  Search as search,
  Settings2 as settings2,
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
export const CircleCheck = createLucideIcon(circleCheck);
export const Clock = createLucideIcon(clock);
export const Minus = createLucideIcon(minus);
export const ArrowDown = createLucideIcon(arrowDown);
export const ArrowUp = createLucideIcon(arrowUp);
export const ListFilter = createLucideIcon(listFilter);
export const ChevronLeft = createLucideIcon(chevronLeft);
export const ChevronDown = createLucideIcon(chevronDown);
export const ChevronRight = createLucideIcon(chevronRight);
export const ChevronsLeft = createLucideIcon(chevronsLeft);
export const ChevronsRight = createLucideIcon(chevronsRight);
export const ChevronsUpDown = createLucideIcon(chevronsUpDown);
export const Copy = createLucideIcon(copy);
export const Download = createLucideIcon(download);
export const Eye = createLucideIcon(eye);
export const EyeOff = createLucideIcon(eyeOff);
export const Ellipsis = createLucideIcon(ellipsis);
export const FileJson = createLucideIcon(fileJson);
export const FileText = createLucideIcon(fileText);
export const GripVertical = createLucideIcon(gripVertical);
export const Image = createLucideIcon(image);
export const LayoutGrid = createLucideIcon(layoutGrid);
export const LoaderCircle = createLucideIcon(loaderCircle);
export const Mail = createLucideIcon(mail);
export const Paperclip = createLucideIcon(paperclip);
export const RefreshCw = createLucideIcon(refreshCw);
export const RotateCcw = createLucideIcon(rotateCcw);
export const Rows3 = createLucideIcon(rows3);
export const Search = createLucideIcon(search);
export const Settings2 = createLucideIcon(settings2);
export const TriangleAlert = createLucideIcon(triangleAlert);
export const X = createLucideIcon(x);
