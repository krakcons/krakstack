import { useState } from "react";
import { TrackingNotice } from "./.";
import { makePreviewPreferences } from "../index.preview";

export const Preview = () => {
  const [preferences] = useState(() => makePreviewPreferences());
  return <TrackingNotice preferences={preferences} />;
};
