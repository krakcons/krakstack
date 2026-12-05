import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { Switch } from "./react";

export const Preview = () => {
  const [animated, setAnimated] = useState(true);
  return (
    <div className="grid gap-4">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={animated}
          onChange={(event) => setAnimated(event.target.checked)}
        />
        {m.switch_animate()}
      </label>
      {(["rectangular", "rounded"] as const).map((variant) =>
        [true, false].map((showText) => (
          <label
            key={`${variant}-${showText}`}
            className="flex items-center gap-3"
          >
            <Switch
              animated={animated}
              locale={getLocale()}
              variant={variant}
              showText={showText}
              defaultChecked={!showText}
            />
            <span>
              {variant === "rectangular"
                ? m.switch_rectangular()
                : m.switch_rounded()}
              {" · "}
              {showText ? m.switch_with_text() : m.switch_without_text()}
            </span>
          </label>
        )),
      )}
    </div>
  );
};
