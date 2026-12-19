import type { Html } from "effect/ui/html";
import {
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
  FolderOpen as folderOpen,
  Captions as captions,
  FileArchive as fileArchive,
  Binary as binary,
  BookOpen as bookOpen,
  Box as box,
  Contact as contact,
  Database as database,
  Disc3 as disc3,
  FileCode as fileCode,
  FileTerminal as fileTerminal,
  FileType as fileType,
  Globe as globe,
  Package as packageIcon,
  Presentation as presentation,
  FileAudio as fileAudio,
  FileImage as fileImage,
  FileSpreadsheet as fileSpreadsheet,
  FileVideo as fileVideo,
  GripVertical as gripVertical,
  Image as image,
  LayoutGrid as layoutGrid,
  LoaderCircle as loaderCircle,
  Mail as mail,
  Paperclip as paperclip,
  RefreshCw as refreshCw,
  RotateCcw as rotateCcw,
  Rows3 as rows3,
  ScanText as scanText,
  Search as search,
  Settings2 as settings2,
  Table as table,
  TriangleAlert as triangleAlert,
  X as x,
  Archive as archive,
  ArchiveRestore as archiveRestore,
  Bell as bell,
  BellDot as bellDot,
  Blocks as blocks,
  Bold as bold,
  Braces as braces,
  CalendarDays as calendarDays,
  CircleAlert as circleAlert,
  CircleCheck as circleCheck,
  Clock as clock,
  CloudUpload as cloudUpload,
  ExternalLink as externalLink,
  File as file,
  FileUp as fileUp,
  Grip as grip,
  ImageUp as imageUp,
  Inbox as inbox,
  Info as info,
  Italic as italic,
  Languages as languages,
  Layers as layers,
  Link2 as link2,
  LocateFixed as locateFixed,
  MapPin as mapPin,
  Minus as minus,
  Monitor as monitor,
  Moon as moon,
  PanelLeft as panelLeft,
  Pencil as pencil,
  Plus as plus,
  Redo2 as redo2,
  SquarePen as squarePen,
  Sun as sun,
  Trash2 as trash2,
  Underline as underline,
  Undo2 as undo2,
  Upload as upload,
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
export const FolderOpen = createLucideIcon(folderOpen);
export const Captions = createLucideIcon(captions);
export const FileArchive = createLucideIcon(fileArchive);
export const Binary = createLucideIcon(binary);
export const BookOpen = createLucideIcon(bookOpen);
export const Box = createLucideIcon(box);
export const Contact = createLucideIcon(contact);
export const Database = createLucideIcon(database);
export const Disc3 = createLucideIcon(disc3);
export const FileCode = createLucideIcon(fileCode);
export const FileTerminal = createLucideIcon(fileTerminal);
export const FileType = createLucideIcon(fileType);
export const Globe = createLucideIcon(globe);
export const Package = createLucideIcon(packageIcon);
export const Presentation = createLucideIcon(presentation);
export const FileAudio = createLucideIcon(fileAudio);
export const FileImage = createLucideIcon(fileImage);
export const FileSpreadsheet = createLucideIcon(fileSpreadsheet);
export const FileVideo = createLucideIcon(fileVideo);
export const GripVertical = createLucideIcon(gripVertical);
export const Image = createLucideIcon(image);
export const LayoutGrid = createLucideIcon(layoutGrid);
export const LoaderCircle = createLucideIcon(loaderCircle);
export const Mail = createLucideIcon(mail);
export const Paperclip = createLucideIcon(paperclip);
export const RefreshCw = createLucideIcon(refreshCw);
export const RotateCcw = createLucideIcon(rotateCcw);
export const Rows3 = createLucideIcon(rows3);
export const ScanText = createLucideIcon(scanText);
export const Search = createLucideIcon(search);
export const Settings2 = createLucideIcon(settings2);
export const Table = createLucideIcon(table);
export const TriangleAlert = createLucideIcon(triangleAlert);
export const X = createLucideIcon(x);
export const Archive = createLucideIcon(archive);
export const ArchiveRestore = createLucideIcon(archiveRestore);
export const Bell = createLucideIcon(bell);
export const BellDot = createLucideIcon(bellDot);
export const Blocks = createLucideIcon(blocks);
export const Bold = createLucideIcon(bold);
export const Braces = createLucideIcon(braces);
export const CalendarDays = createLucideIcon(calendarDays);
export const CircleAlert = createLucideIcon(circleAlert);
export const CircleCheck = createLucideIcon(circleCheck);
export const Clock = createLucideIcon(clock);
export const CloudUpload = createLucideIcon(cloudUpload);
export const ExternalLink = createLucideIcon(externalLink);
export const File = createLucideIcon(file);
export const FileUp = createLucideIcon(fileUp);
export const Grip = createLucideIcon(grip);
export const ImageUp = createLucideIcon(imageUp);
export const Inbox = createLucideIcon(inbox);
export const Info = createLucideIcon(info);
export const Italic = createLucideIcon(italic);
export const Languages = createLucideIcon(languages);
export const Layers = createLucideIcon(layers);
export const Link2 = createLucideIcon(link2);
export const LocateFixed = createLucideIcon(locateFixed);
export const MapPin = createLucideIcon(mapPin);
export const Minus = createLucideIcon(minus);
export const Monitor = createLucideIcon(monitor);
export const Moon = createLucideIcon(moon);
export const PanelLeft = createLucideIcon(panelLeft);
export const Pencil = createLucideIcon(pencil);
export const Plus = createLucideIcon(plus);
export const Redo2 = createLucideIcon(redo2);
export const SquarePen = createLucideIcon(squarePen);
export const Sun = createLucideIcon(sun);
export const Trash2 = createLucideIcon(trash2);
export const Underline = createLucideIcon(underline);
export const Undo2 = createLucideIcon(undo2);
export const Upload = createLucideIcon(upload);
