import { mountSupportPreview } from "@/components/registry-previews/support-dialog-preview.client";
import "./support.css";

const root = document.querySelector<HTMLElement>("#root");
if (!root) throw new Error("Missing fixture root");

let attempts = 0;
mountSupportPreview("html", root, "en", "support@example.com", {}, () => {
  if (++attempts === 1) throw new Error("Fixture delivery failure");
});
