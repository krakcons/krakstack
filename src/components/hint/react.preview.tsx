import { useId } from "react";
import { Hint } from "./react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { m } from "@/paraglide/messages";

export const Preview = () => {
  const id = useId();
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-10">
      <Hint content={m.hint_demo_help()} triggerLabel={m.hint_demo_trigger()}>
        {({ descriptionId }) => (
          <div className="grid gap-2">
            <Label htmlFor={id}>{m.hint_demo_label()}</Label>
            <Input id={id} aria-describedby={descriptionId} />
          </div>
        )}
      </Hint>
      <div className="grid gap-2">
        <p className="text-sm font-medium">{m.hint_demo_icon_label()}</p>
        <Hint
          content={m.hint_demo_icon_help()}
          triggerLabel={m.hint_demo_icon_trigger()}
        />
      </div>
    </div>
  );
};
