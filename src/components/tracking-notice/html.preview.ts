import { makeTrackingNotice } from "./html";
import { makePreviewPreferences } from "./index.preview";

export const Preview = makeTrackingNotice(makePreviewPreferences());
