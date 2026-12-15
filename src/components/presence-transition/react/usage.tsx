import { PresenceTransition } from "@krak-stack/registry/presence-transition/react";
import { useId, useState } from "react";

export const Details = () => {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "Hide details" : "Show details"}
      </button>
      <div id={id}>
        <PresenceTransition open={open}>
          <p>Additional details</p>
        </PresenceTransition>
      </div>
    </>
  );
};
