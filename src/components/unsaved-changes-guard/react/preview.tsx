import { useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { m } from "@/paraglide/messages";
import { getLocale, localizeHref } from "@/paraglide/runtime";
import { unsavedChangesGuardMessages } from "../index";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Preview = () => {
  const id = useId();
  const [saved, setSaved] = useState("KrakStack");
  const [draft, setDraft] = useState(saved);
  const dirty = draft !== saved;
  const [blocked, setBlocked] = useState(false);
  const proceeding = useRef(false);
  const copy = unsavedChangesGuardMessages(getLocale());
  const href = localizeHref("/docs");
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (proceeding.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);
  return (
    <div className="grid max-w-lg gap-4">
      <AlertDialog open={blocked} onOpenChange={setBlocked}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.title}</AlertDialogTitle>
            <AlertDialogDescription>{copy.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{copy.stay}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                proceeding.current = true;
                window.location.assign(href);
              }}
            >
              {copy.leave}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Label htmlFor={id}>{m.interactions_project_name()}</Label>
      <Input
        id={id}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" disabled={!dirty} onClick={() => setSaved(draft)}>
          {m.interactions_save_locally()}
        </Button>
        <a
          href={href}
          onClick={(event) => {
            if (!dirty) return;
            event.preventDefault();
            setBlocked(true);
          }}
          className="text-sm underline underline-offset-4"
        >
          {m.interactions_try_leaving()}
        </a>
      </div>
      <p role="status" className="text-muted-foreground text-sm">
        {dirty ? m.interactions_unsaved() : m.interactions_saved()}
      </p>
      <p className="text-muted-foreground text-sm">
        {m.interactions_guard_help()}
      </p>
    </div>
  );
};
