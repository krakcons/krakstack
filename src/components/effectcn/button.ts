// From https://effectcn.com/r/button.json, with Effect 4.2 imports.
import {
  Button as KitButton,
  type ButtonElement,
  type ButtonProps,
} from "effect/ui/kit";
import { cn } from "@/lib/utils";

const base =
  "inline-flex h-8.5 shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent px-3.5 text-[13px] leading-none font-medium whitespace-nowrap no-underline select-none transition-[background-color,border-color,color,opacity] duration-150 active:translate-y-px data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:size-[15px] [&_svg]:shrink-0 data-[loading]:before:size-3 data-[loading]:before:animate-spin data-[loading]:before:rounded-full data-[loading]:before:border-2 data-[loading]:before:border-current data-[loading]:before:border-r-transparent";
const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/85",
  secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
  outline:
    "border-input bg-background text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground",
  ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
  brand: "bg-brand-soft text-brand-soft-foreground hover:bg-brand-soft/85",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive/85",
  link: "h-auto px-0 text-foreground underline decoration-transparent underline-offset-4 hover:decoration-current",
} as const;
const sizes = {
  default: "",
  sm: "h-7 rounded-sm px-2.5 text-xs",
  lg: "h-10 px-5 text-sm",
  icon: "w-8.5 px-0",
  "icon-sm": "h-7 w-7 rounded-sm px-0",
} as const;

export const buttonVariants = (
  options: {
    variant?: keyof typeof variants | undefined;
    size?: keyof typeof sizes | undefined;
    class?: string | undefined;
  } = {},
) =>
  cn(
    base,
    variants[options.variant ?? "default"],
    sizes[options.size ?? "default"],
    options.class,
  );

export const Button = <Msg, R = never>(
  h: { readonly button: ButtonElement<Msg> },
  options: NonNullable<Parameters<typeof buttonVariants>[0]> & {
    loading?: boolean | undefined;
    element?: ButtonElement<Msg, R> | undefined;
    props?: ButtonProps | undefined;
    onPress?: NoInfer<Msg> | undefined;
  } = {},
) =>
  KitButton<Msg, R>(h, {
    element: options.element,
    onPress: options.onPress,
    props: options.loading
      ? { ...options.props, disabled: true, focusableWhenDisabled: true }
      : options.props,
  })
    .class(buttonVariants(options))
    .attr("data-loading", options.loading ? "" : undefined);
