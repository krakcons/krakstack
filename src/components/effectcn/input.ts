// From https://effectcn.com/r/input.json, with Effect 4.2 imports.
import type { Html } from "effect/ui/html";
import {
  Input as KitInput,
  type InputElement,
  type InputProps,
} from "effect/ui/kit";
import { cn } from "@/lib/utils";

const base =
  "block h-8.5 w-full min-w-0 rounded-md border border-input bg-background px-3 text-[13px] text-foreground shadow-sm outline-none " +
  "transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground " +
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 " +
  "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20 " +
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 " +
  "[&[readonly]]:bg-muted [&[readonly]]:text-muted-foreground [&[readonly]]:shadow-none " +
  "[&[type=file]]:cursor-pointer [&[type=file]]:pl-0 [&[type=file]]:leading-8 [&[type=file]]:text-muted-foreground " +
  "file:mr-3 file:h-8 file:cursor-pointer file:border-0 file:border-r file:border-solid file:border-input file:bg-muted file:px-3 " +
  "file:text-[13px] file:font-medium file:text-foreground";

const sizes = {
  default: "",
  sm: "h-7 rounded-sm px-2.5 text-xs",
  lg: "h-10 px-3.5 text-sm",
} as const;

type ClassOption = { readonly class?: string | undefined };
type InputOptions = ClassOption & {
  readonly size?: keyof typeof sizes | undefined;
};

/** Also styles a native textarea or select without replacing its behavior. */
export const inputVariants = (options: InputOptions = {}) =>
  cn(base, sizes[options.size ?? "default"], options.class);

export const Input = <Msg, R = never>(
  h: { readonly input: InputElement<Msg> },
  options: InputOptions & {
    readonly element?: InputElement<Msg, R> | undefined;
    readonly props: InputProps;
    readonly onUpdate?:
      | ((event: { readonly value: string }) => NoInfer<Msg> | undefined)
      | undefined;
  },
) => KitInput<Msg, R>(h, options).class(inputVariants(options));

export const InputGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "border-input bg-background flex h-8.5 w-full items-center rounded-md border shadow-sm",
      "focus-within:border-ring focus-within:ring-ring/20 transition-[border-color,box-shadow] duration-150 focus-within:ring-3",
      "has-[input[aria-invalid=true]]:border-destructive has-[input[data-disabled]]:opacity-50",
      "[&>input]:h-full [&>input]:flex-1 [&>input]:border-0 [&>input]:bg-transparent [&>input]:shadow-none [&>input]:focus-visible:ring-0",
      options.class,
    ),
  );
