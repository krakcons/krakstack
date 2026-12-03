/** Browser measurement is lifecycle work, not a second source of view state. */
export const observeHeight = (
  wrapper: HTMLDivElement,
  element: HTMLDivElement,
  duration: () => number,
) => {
  if (!globalThis.ResizeObserver) return () => {};
  let previous: number | undefined;
  let animation: Animation | undefined;
  const motion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  const stop = () => {
    animation?.cancel();
    animation = undefined;
  };
  const onMotion = () => {
    if (motion?.matches) stop();
  };
  motion?.addEventListener("change", onMotion);
  const observer = new ResizeObserver(() => {
    if (element.getClientRects().length === 0) return;
    const height = element.getBoundingClientRect().height;
    if (height === previous) return;
    const from = Number.parseFloat(getComputedStyle(wrapper).height);
    stop();
    wrapper.style.height = `${height}px`;
    const ms = duration();
    if (
      previous !== undefined &&
      Number.isFinite(from) &&
      Number.isFinite(ms) &&
      ms > 0 &&
      !motion?.matches
    ) {
      animation = wrapper.animate?.(
        [{ height: `${from}px` }, { height: `${height}px` }],
        { duration: ms, easing: "cubic-bezier(0.2, 0, 0, 1)" },
      );
    }
    previous = height;
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    motion?.removeEventListener("change", onMotion);
    stop();
    wrapper.style.height = "";
  };
};
