type BlockShortcut =
  | { format: "heading"; level: number }
  | { format: "numberedList"; start: number }
  | { format: "taskList"; checked: boolean }
  | { format: "bulletList" | "quote" | "codeBlock" | "divider" };

export const readTaskMarker = (marker: string): boolean | undefined =>
  /^\[[ xX\u00a0]?\]$/.test(marker) ? /^\[[xX]\]$/.test(marker) : undefined;

// These rules receive the text before the triggering space.
const blockShortcuts = [
  (marker) =>
    /^#{1,6}$/.test(marker)
      ? { format: "heading", level: marker.length }
      : undefined,
  (marker) => (/^[-*+]$/.test(marker) ? { format: "bulletList" } : undefined),
  (marker) =>
    /^\d{1,9}[.)]$/.test(marker)
      ? { format: "numberedList", start: Number(marker.slice(0, -1)) }
      : undefined,
  (marker) => {
    const checked = readTaskMarker(marker.replace(/^[-*+] /, ""));
    return checked === undefined ? undefined : { format: "taskList", checked };
  },
  (marker) => (marker === ">" ? { format: "quote" } : undefined),
  (marker) => (marker === "```" ? { format: "codeBlock" } : undefined),
  (marker) =>
    /^(?:---|\*\*\*|___)$/.test(marker) ? { format: "divider" } : undefined,
] satisfies ReadonlyArray<(marker: string) => BlockShortcut | undefined>;

export const readBlockShortcut = (
  marker: string,
): BlockShortcut | undefined => {
  for (const match of blockShortcuts) {
    const shortcut = match(marker);
    if (shortcut) return shortcut;
  }
  return undefined;
};
