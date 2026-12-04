"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type SVGProps,
} from "react";
import { cn } from "@/lib/utils";

/*! Solid lightbulb by Font Awesome Free 5.15.2 (https://fontawesome.com), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Adapted to JSX. */
export const SolidLightbulb = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 352 512"
    width="1em"
    height="1em"
    fill="currentColor"
    aria-hidden="true"
    {...props}
  >
    <path d="M96.06 454.35c.01 6.29 1.87 12.45 5.36 17.69l17.09 25.69a31.99 31.99 0 0 0 26.64 14.28h61.71a31.99 31.99 0 0 0 26.64-14.28l17.09-25.69a31.989 31.989 0 0 0 5.36-17.69l.04-38.35H96.01l.05 38.35zM0 176c0 44.37 16.45 84.85 43.56 115.78 16.52 18.85 42.36 58.23 52.21 91.45.04.26.07.52.11.78h160.24c.04-.26.07-.51.11-.78 9.85-33.22 35.69-72.6 52.21-91.45C335.55 260.85 352 220.37 352 176 352 78.61 272.91-.3 175.45 0 73.44.31 0 82.97 0 176zm176-80c-44.11 0-80 35.89-80 80 0 8.84-7.16 16-16 16s-16-7.16-16-16c0-61.76 50.24-112 112-112 8.84 0 16 7.16 16 16s-7.16 16-16 16z" />
  </svg>
);

export type HintProps = {
  content: string;
  triggerLabel: string;
  children?: (props: { descriptionId: string }) => ReactNode;
  icon?: ReactNode;
  className?: string;
  classNames?: Partial<
    Record<"target" | "aside" | "trigger" | "icon" | "content", string>
  >;
};

/** Inline supplementary guidance, not a substitute for instructions or errors. */
export const Hint = ({
  content,
  triggerLabel,
  children,
  icon = <SolidLightbulb />,
  className,
  classNames,
}: HintProps) => {
  const descriptionId = useId();
  const root = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = !dismissed && (hovered || focused || pinned);
  const state = open ? "open" : "closed";

  useEffect(() => {
    if (!open) return;
    const dismiss = () => {
      setPinned(false);
      setDismissed(true);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target)
      ) {
        dismiss();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div
      ref={root}
      data-slot="hint"
      data-state={state}
      className={cn(
        children
          ? "grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_16rem]"
          : "inline-flex",
        className,
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        setHovered(true);
        setDismissed(false);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => {
        setFocused(true);
        setDismissed(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
          setPinned(false);
        }
      }}
    >
      {children ? (
        <div
          data-slot="hint-target"
          className={cn("min-w-0", classNames?.target)}
        >
          {children({ descriptionId })}
        </div>
      ) : null}
      <div
        data-slot="hint-aside"
        className={cn("flex items-start gap-2", classNames?.aside)}
      >
        <button
          type="button"
          data-slot="hint-trigger"
          data-state={state}
          aria-label={triggerLabel}
          aria-expanded={open}
          aria-controls={descriptionId}
          aria-describedby={descriptionId}
          className={cn(
            "focus-visible:outline-ring inline-flex size-8 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2",
            open ? "text-primary" : "text-muted-foreground",
            classNames?.trigger,
          )}
          onClick={() => {
            setPinned(!pinned);
            setDismissed(pinned);
          }}
        >
          <span
            data-slot="hint-icon"
            aria-hidden="true"
            className={cn("inline-flex [&>svg]:size-5", classNames?.icon)}
          >
            {icon}
          </span>
        </button>
        <p
          id={descriptionId}
          data-slot="hint-content"
          data-state={state}
          className={cn(
            "text-muted-foreground m-0 min-w-0 pt-1 text-sm leading-relaxed data-[state=closed]:invisible",
            classNames?.content,
          )}
        >
          {content}
        </p>
      </div>
    </div>
  );
};
