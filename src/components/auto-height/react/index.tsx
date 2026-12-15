import { useEffect, useRef, type ReactNode } from "react";
import { observeHeight } from "../index";
import type { AutoHeightProps as SharedProps } from "../schema";

export type AutoHeightProps = SharedProps & { children: ReactNode };

/** Measures content, not the animated container. SSR and observer-less browsers stay auto-sized. */
export const AutoHeight = ({
  children,
  duration = 200,
  className,
  contentClassName,
}: AutoHeightProps) => {
  const content = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = content.current;
    const wrapper = container.current;
    if (element && wrapper)
      return observeHeight(wrapper, element, () => duration);
  }, [duration]);
  return (
    <div
      ref={container}
      data-slot="auto-height"
      className={className}
      style={{ overflow: "clip", boxSizing: "content-box" }}
    >
      <div
        ref={content}
        className={contentClassName}
        style={{ display: "flow-root" }}
      >
        {children}
      </div>
    </div>
  );
};
