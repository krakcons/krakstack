import {
  DangerConfirmation,
  RunConfirmation,
} from "@/components/danger-confirmation/html";
import { SendSupport, SupportDialog } from "@/components/support/html";
import { Effect } from "effect";
import { Component } from "effect/ui";
import { BrowserHost } from "effect/ui/html";
import "./support.css";

const root = document.querySelector<HTMLElement>("#root");
if (!root) throw new Error("Missing fixture root");

let attempts = 0;
const Support = SupportDialog.pipe(
  Component.provide(
    SendSupport.layerFromSubmit(() => {
      if (++attempts === 1) throw new Error("Fixture delivery failure");
    }),
  ),
);

Effect.runFork(
  BrowserHost.mountEffect(
    Support,
    { locale: "en", supportEmail: "support@example.com" },
    root,
    { head: false },
  ).pipe(Effect.andThen(Effect.never), Effect.scoped),
);

const confirmation = document.querySelector<HTMLElement>("#confirmation");
if (!confirmation) throw new Error("Missing confirmation fixture root");

let confirmations = 0;
const Confirmation = DangerConfirmation.pipe(
  Component.provide(
    RunConfirmation.layerFromConfirm(async () => {
      confirmations++;
      await new Promise<void>((resolve) => {
        window.addEventListener("finish-confirmation", () => resolve(), {
          once: true,
        });
      });
      if (confirmations === 1) throw new Error("Fixture confirmation failure");
    }),
  ),
);

Effect.runFork(
  BrowserHost.mountEffect(
    Confirmation,
    {
      title: "Delete workspace",
      description: "This cannot be undone.",
      triggerLabel: "Open confirmation",
      confirmation: "DELETE",
    },
    confirmation,
    { head: false },
  ).pipe(Effect.andThen(Effect.never), Effect.scoped),
);
