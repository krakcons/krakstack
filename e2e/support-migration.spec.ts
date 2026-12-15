import { execFile } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import tailwind from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createServer as createViteServer } from "vite";

const repo = fileURLToPath(new URL("..", import.meta.url));
const run = promisify(execFile);

const openFixture = async (
  root: string,
  cacheDir?: string,
  htmlOnly = false,
) => {
  const server = await createViteServer({
    root,
    cacheDir,
    configFile: false,
    plugins: htmlOnly ? [tailwind()] : [tailwind(), react()],
    resolve: { alias: { "@": join(root, "src") } },
    optimizeDeps: {
      exclude: ["@krak-stack/registry"],
      include: ["effect", "effect/ui", "effect/ui/html", "effect/ui/kit"],
      entries: [
        root === repo ? "e2e/fixtures/support-html.html" : "index.html",
      ],
    },
    server: { host: "127.0.0.1", port: 0 },
  });
  try {
    await server.listen();
    const url = server.resolvedUrls?.local[0];
    if (!url) throw new Error("Could not start the Support fixture");
    return { url, close: () => server.close() };
  } catch (error) {
    await server.close();
    throw error;
  }
};

const installSource = async (root: string, items: readonly string[]) => {
  const registry = createServer(async (request, response) => {
    const file = /^\/r\/([\w-]+\.json)$/.exec(request.url ?? "")?.[1];
    if (!file) {
      response.writeHead(404).end();
      return;
    }
    try {
      const json = await readFile(join(repo, "public", "r", file));
      response.writeHead(200, { "Content-Type": "application/json" }).end(json);
    } catch {
      response.writeHead(404).end();
    }
  });
  try {
    const port = await new Promise<number>((resolve, reject) => {
      registry.once("error", reject);
      registry.listen(0, "127.0.0.1", () => {
        const address = registry.address();
        if (address && typeof address !== "string") resolve(address.port);
        else reject(new Error("Could not start the fixture registry"));
      });
    });
    await writeFile(
      join(root, "components.json"),
      JSON.stringify({
        style: "base-vega",
        rsc: false,
        tsx: true,
        tailwind: { css: "support.css", baseColor: "zinc", cssVariables: true },
        aliases: {
          components: "@/components/ui",
          ui: "@/components/ui",
          utils: "@/lib/utils",
          lib: "@/lib",
          hooks: "@/hooks",
        },
        registries: { "@krak-stack": `http://127.0.0.1:${port}/r/{name}.json` },
      }),
    );
    await run(
      process.execPath,
      [
        join(repo, "node_modules/shadcn/dist/index.js"),
        "add",
        ...items,
        "--yes",
      ],
      { cwd: root, timeout: 90_000 },
    );
  } finally {
    await new Promise<void>((resolve) => registry.close(() => resolve()));
  }
};

const checkSupport = async (page: Page, url: string) => {
  page.setDefaultTimeout(10_000);
  await page.goto(url, { waitUntil: "commit" });
  const trigger = page.getByRole("button", { name: "Tell us how we can help" });
  const dialog = page.getByRole("dialog");
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  const message = dialog.getByRole("textbox", {
    name: "Tell us how we can help",
  });
  const email = dialog.getByRole("textbox", { name: /Reply email/ });
  const send = dialog.getByRole("button", { name: "Send message" });
  await email.fill("not-an-email");
  await send.click();
  await expect(message).toHaveAccessibleDescription(
    "Enter a message of 5,000 characters or fewer.",
  );
  await expect(email).toHaveAccessibleDescription(
    "Enter a valid reply email address.",
  );
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveCSS("border-top-color", "rgb(220, 38, 38)");

  await email.fill("reader@example.com");
  await message.fill("Need help");
  await send.click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Could not send your message. Try again.",
  );
  await expect(message).toHaveValue("Need help");
  await send.click();
  await expect(
    dialog.getByRole("heading", { name: "Message sent" }),
  ).toBeVisible();
};

const checkDangerConfirmation = async (page: Page, retry = false) => {
  const trigger = page.getByRole("button", { name: "Open confirmation" });
  const dialog = page.getByRole("alertdialog");
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  const confirm = dialog.getByRole("button", { name: "Confirm deletion" });
  await expect(confirm).toBeDisabled();
  await dialog.getByRole("textbox").fill("DELETE ");
  await expect(confirm).toBeDisabled();
  await dialog.getByRole("textbox").fill("DELETE");
  await confirm.click();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await page.evaluate(() =>
    window.dispatchEvent(new Event("finish-confirmation")),
  );
  if (retry) {
    await expect(dialog.getByRole("status")).toContainText(
      "Could not complete",
    );
    await expect(dialog.getByRole("textbox")).toHaveValue("DELETE");
    await confirm.click();
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await page.evaluate(() =>
      window.dispatchEvent(new Event("finish-confirmation")),
    );
  }
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(dialog.getByRole("textbox")).toHaveValue("");
};

test("the Effect UI HTML preview can dismiss, validate and retry", async ({
  page,
}, testInfo) => {
  const fixture = await openFixture(repo, testInfo.outputPath("vite"));
  try {
    await checkSupport(
      page,
      new URL("e2e/fixtures/support-html.html", fixture.url).href,
    );
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Close", exact: true })
      .click();
    await checkDangerConfirmation(page, true);
  } finally {
    await fixture.close();
  }
});

// Both npm fixtures pack from the same build output directory.
test.describe.configure({ mode: "default" });

for (const { method, html } of [
  { method: "npm tarball", html: false },
  { method: "shadcn source", html: false },
  { method: "npm tarball", html: true },
  { method: "shadcn source", html: true },
] as const) {
  const description = html
    ? "Support and DangerConfirmation HTML"
    : "Support and DangerConfirmation React";
  test(`${description} works in a standalone app installed from the ${method}`, async ({
    page,
  }) => {
    test.skip(
      process.env.TEST_SUPPORT_INSTALLS !== "1",
      "Run bun run test:support-migration to check clean installs",
    );
    test.setTimeout(240_000); // Includes dependency installation, not browser assertions.
    const root = await mkdtemp(join(tmpdir(), "krak-support-"));
    try {
      const packaged = method === "npm tarball";
      const primitiveDir = html
        ? packaged
          ? "components/effectcn"
          : "components/ui/effectcn"
        : "components/ui";
      const primitives = html
        ? ["alert-dialog", "button", "dialog", "field", "input", "select"].map(
            (name) => `${name}.ts`,
          )
        : [
            "alert-dialog",
            "button",
            "dialog",
            "field",
            "input",
            "input-group",
            "label",
            "separator",
            "textarea",
          ].map((name) => `${name}.tsx`);
      await mkdir(join(root, "src", primitiveDir), {
        recursive: true,
      });
      await mkdir(join(root, "src/lib"));
      await writeFile(
        join(root, "src/lib/utils.ts"),
        'export { cn } from "cn";\n',
      );
      if (html) {
        await writeFile(
          join(root, "src/lib/cn.ts"),
          'export { cn } from "./utils";\n',
        );
      }
      const consumerModules = await Promise.all(
        primitives.map(async (file) => {
          const source = await readFile(
            join(
              repo,
              "src",
              html ? "components/effectcn" : "components/ui",
              file,
            ),
            "utf8",
          );
          const path = join(primitiveDir, file);
          const content = `// App-owned primitive\n${source}`;
          await writeFile(join(root, "src", path), content);
          return { path, content };
        }),
      );
      await writeFile(
        join(root, "package.json"),
        JSON.stringify({
          name: "support-migration-fixture",
          private: true,
          type: "module",
          dependencies: {
            cn: "0.3.0",
            effect: "4.2.0",
            tailwindcss: "^4.3.1",
            "tw-animate-css": "1.4.0",
            ...(!html && {
              "@base-ui/react": "1.5.0",
              "class-variance-authority": "0.7.1",
              "lucide-react": "^1.18.0",
              react: "19.2.7",
              "react-dom": "19.2.7",
            }),
          },
        }),
      );
      await writeFile(
        join(root, "tsconfig.json"),
        JSON.stringify({
          compilerOptions: { jsx: "react-jsx", paths: { "@/*": ["./src/*"] } },
        }),
      );
      await copyFile(
        join(repo, "e2e/fixtures/support.css"),
        join(root, "support.css"),
      );
      if (packaged) {
        const tarball = join(root, "registry.tgz");
        await run(
          "bun",
          ["pm", "--cwd", "packages/registry", "pack", "--filename", tarball],
          { cwd: repo, timeout: 90_000 },
        );
        await run(
          "npm",
          ["install", "--no-audit", "--no-fund", "--ignore-scripts", tarball],
          { cwd: root, timeout: 90_000 },
        );
        if (html) {
          await expect(
            readFile(join(root, "node_modules/react/package.json"), "utf8"),
          ).rejects.toMatchObject({ code: "ENOENT" });
          await expect(
            readFile(join(root, "node_modules/react-dom/package.json"), "utf8"),
          ).rejects.toMatchObject({ code: "ENOENT" });
        }
        const css = await readFile(join(root, "support.css"), "utf8");
        await writeFile(
          join(root, "support.css"),
          `@import "@krak-stack/registry/tailwind.css";\n${css}`,
        );
      } else {
        await installSource(
          root,
          html
            ? [
                "@krak-stack/danger-confirmation-html",
                "@krak-stack/support-dialog-html",
                "@krak-stack/async-action-button-html",
                "@krak-stack/copy-value-html",
                "@krak-stack/loading-html",
                "@krak-stack/pagination-html",
                "@krak-stack/app-brand-html",
              ]
            : [
                "@krak-stack/support-dialog",
                "@krak-stack/danger-confirmation",
                "@krak-stack/async-action-button",
                "@krak-stack/editable-text",
                "@krak-stack/copy-value",
              ],
        );
      }
      for (const { path, content } of consumerModules) {
        expect(await readFile(join(root, "src", path), "utf8")).toBe(content);
      }
      await writeFile(
        join(root, "index.html"),
        '<!doctype html><html lang="en"><body><div id="root"></div><div id="support"></div><script type="module" src="/main.jsx"></script></body></html>',
      );
      await writeFile(
        join(root, "main.jsx"),
        html
          ? `
         import { Effect, Redacted, Schema } from "effect";
         import { Component, UiSchema } from "effect/ui";
         import { BrowserHost, Html } from "effect/ui/html";
         import { DangerConfirmation, RunConfirmation } from ${JSON.stringify(packaged ? "@krak-stack/registry/danger-confirmation/html" : "./src/components/ui/danger-confirmation/html")};
         import { SupportDialog, SendSupport } from ${JSON.stringify(packaged ? "@krak-stack/registry/support/html" : "./src/components/support/html")};
          import { KrakstackProvider } from ${JSON.stringify(packaged ? "@krak-stack/registry/krakstack-provider/html" : "./src/components/ui/krakstack-provider/html")};
          import { AsyncActionButton, RunAsyncAction } from ${JSON.stringify(packaged ? "@krak-stack/registry/async-action-button/html" : "@/components/ui/async-action-button/html")};
          import { CopyButton } from ${JSON.stringify(packaged ? "@krak-stack/registry/copy-button/html" : "@/components/ui/copy-button/html")};
          import { CopyValue } from ${JSON.stringify(packaged ? "@krak-stack/registry/copy-value/html" : "@/components/ui/copy-value/html")};
          import { Loading } from ${JSON.stringify(packaged ? "@krak-stack/registry/loading/html" : "@/components/loading/html")};
          import { Pagination } from ${JSON.stringify(packaged ? "@krak-stack/registry/pagination/html" : "@/components/pagination/html")};
          import { AppBrand } from ${JSON.stringify(packaged ? "@krak-stack/registry/app-brand/html" : "@/components/app-brand/html")};
         import "./support.css";
         let submissions = 0;
         const support = SupportDialog.pipe(
           Component.provide(SendSupport.layerFromSubmit(async () => {
             if (++submissions === 1) throw new Error("Fixture delivery failure");
           })),
         );
         let attempts = 0;
         const dialog = DangerConfirmation.pipe(
           Component.provide(RunConfirmation.layerFromConfirm(async () => {
             await new Promise((resolve) => {
               window.addEventListener("finish-confirmation", resolve, { once: true });
             });
             if (++attempts === 1) throw new Error("Fixture confirmation failure");
           })),
         );
          const locale = new URLSearchParams(location.search).get("locale") ?? "en";
          let actionAttempts = 0;
          const action = AsyncActionButton.pipe(
            Component.provide(RunAsyncAction.layerFromAction(async () => {
              if (++actionAttempts === 1) throw new Error("Fixture action failure");
            })),
          );
         const app = Html.component({
           name: "Fixture",
            model: Schema.Struct({ page: Schema.Int, pageSize: Schema.Int }).annotate({ identifier: "FixtureModel" }),
            message: UiSchema.TaggedEnum({
              PageChanged: { page: Schema.Int },
              PageSizeChanged: { pageSize: Schema.Int },
            }).annotate({ identifier: "FixtureMessage" }),
         }).make({
            init: () => ({ page: 0, pageSize: 20 }),
            update: ($, event) => event._tag === "PageChanged"
              ? { ...$.model, page: event.page }
              : { page: 0, pageSize: event.pageSize },
            view: (h, { page, pageSize }) => KrakstackProvider(h, {
             props: { locale },
             view: () => h.div(
                support(h, {}),
                action(h, { props: { label: "Run installed action" } }),
                CopyButton(h, { props: { value: Redacted.make("bun run dev"), valueDescription: "command" } }),
                CopyValue(h, { props: { value: Redacted.make("fixture-42"), label: "fixture value", secret: true, autoHideDelay: 1000 } }),
                 Loading(h, { props: { label: "Loading fixture" } }),
                 h.a.attr("href", "/").children(
                   AppBrand(h, { props: { label: "Fixture brand", subtitle: "Documentation" } }),
                 ),
                 Pagination(h, {
                   props: { locale: "en", page, pageSize, pageCount: Math.ceil(137 / pageSize), totalRows: 137 },
                   onEmit: { PageChanged: (event) => event, PageSizeChanged: (event) => event },
                 }),
               dialog(h, {
                 props: {
                   locale: "en",
                   title: "Delete workspace",
                   description: "This cannot be undone.",
                   triggerLabel: "Open confirmation",
                   confirmation: "DELETE",
                 },
               }),
             ),
           }),
         });
         Effect.runFork(
           BrowserHost.mountEffect(app, {}, document.getElementById("root"), { head: false }).pipe(
             Effect.andThen(Effect.never),
             Effect.scoped,
           ),
         );
        `
          : `
         import { useState } from "react";
         import { createRoot } from "react-dom/client";
         import { SupportDialog } from ${JSON.stringify(packaged ? "@krak-stack/registry/support/react" : "./src/components/support")};
          import { DangerConfirmation } from ${JSON.stringify(packaged ? "@krak-stack/registry/danger-confirmation/react" : "./src/components/ui/danger-confirmation")};
           import { AsyncActionButton } from ${JSON.stringify(packaged ? "@krak-stack/registry/async-action-button" : "./src/components/ui/async-action-button")};
           import { EditableText } from ${JSON.stringify(packaged ? "@krak-stack/registry/editable-text" : "./src/components/ui/editable-text")};
           import { CopyButton } from ${JSON.stringify(packaged ? "@krak-stack/registry/copy-button" : "./src/components/ui/copy-button")};
           import { CopyValue } from ${JSON.stringify(packaged ? "@krak-stack/registry/copy-value" : "./src/components/ui/copy-value")};
          ${
            packaged
              ? `
           import { AsyncActionButton as ReactAsyncActionButton } from "@krak-stack/registry/async-action-button/react";
           import { EditableText as ReactEditableText } from "@krak-stack/registry/editable-text/react";
           import { CopyButton as ReactCopyButton } from "@krak-stack/registry/copy-button/react";
           import { CopyValue as ReactCopyValue } from "@krak-stack/registry/copy-value/react";
           if (AsyncActionButton !== ReactAsyncActionButton) throw new Error("Async action entry points differ");
           if (EditableText !== ReactEditableText) throw new Error("Editable text entry points differ");
           if (CopyButton !== ReactCopyButton || CopyValue !== ReactCopyValue) throw new Error("Clipboard entry points differ");
          `
              : ""
          }
         import "./support.css";
         let attempts = 0;
         const App = () => {
            const [open, setOpen] = useState(false);
            const [project, setProject] = useState("Original project");
           return <>
             <SupportDialog locale="en" onSubmit={() => {
               if (++attempts === 1) throw new Error("Fixture delivery failure");
             }} />
              <button type="button" onClick={() => setOpen(true)}>Open confirmation</button>
               <AsyncActionButton onAction={async () => {}}>Run installed action</AsyncActionButton>
               <EditableText label="Fixture project" value={project} onSave={async (value) => setProject(value)} />
               <CopyButton value="bun run dev" valueDescription="command" />
               <CopyValue label="fixture value" value="fixture-42" />
             <DangerConfirmation
               locale="en"
               open={open}
               onOpenChange={setOpen}
               title="Delete workspace"
               description="This cannot be undone."
               confirmation="DELETE"
               onConfirm={() => new Promise((resolve) => {
                 window.addEventListener("finish-confirmation", () => resolve(), { once: true });
               })}
             />
           </>;
         };
         createRoot(document.getElementById("root")).render(<App />);
      `,
      );
      const fixture = await openFixture(root, undefined, html);
      try {
        await checkSupport(page, fixture.url);
        const supportDialog = page.getByRole("dialog");
        await supportDialog
          .getByRole("button", { name: "Close", exact: true })
          .click();
        await expect(supportDialog).toBeHidden();
        if (!html) {
          await page
            .getByRole("button", { name: "Run installed action" })
            .click();
          await expect(
            page.getByRole("button", { name: "Completed" }),
          ).toBeVisible();
          const edit = page.getByRole("button", {
            name: "Edit Fixture project",
          });
          await edit.click();
          const draft = page.getByRole("textbox", { name: "Fixture project" });
          await draft.fill("Updated fixture project");
          await draft.press("Enter");
          await expect(edit).toHaveText("Updated fixture project");
        }
        await page
          .context()
          .grantPermissions(["clipboard-read", "clipboard-write"], {
            origin: new URL(fixture.url).origin,
          });
        for (const [label, value] of [
          ["command", "bun run dev"],
          ["fixture value", "fixture-42"],
        ]) {
          await page
            .getByRole("button", { name: `Copy ${label}`, exact: true })
            .click();
          await expect
            .poll(() => page.evaluate(() => navigator.clipboard.readText()))
            .toBe(value);
        }
        if (html) {
          await expect(
            page.getByRole("link", { name: "Fixture brand Documentation" }),
          ).toHaveAttribute("href", "/");
          await expect(
            page.getByRole("status").filter({ hasText: "Loading fixture" }),
          ).toBeVisible();
          await expect(
            page.getByRole("button", { name: "Go to previous page" }),
          ).toBeDisabled();
          const nextPage = page.getByRole("button", {
            name: "Go to next page",
          });
          await nextPage.focus();
          await nextPage.press("Enter");
          await expect(page.getByText("Page 2 of 7")).toBeVisible();
          const pageSize = page.getByRole("combobox", { name: "Page size" });
          await pageSize.focus();
          await pageSize.press("Enter");
          await expect(page.getByRole("option", { name: "50" })).toBeVisible();
          await page.keyboard.press("ArrowDown");
          await page.keyboard.press("Enter");
          await expect(page.getByText("Page 1 of 3")).toBeVisible();
          await expect(pageSize).toBeFocused();
          const masked = page.getByLabel("fixture value: Hidden value");
          await expect(masked).toHaveAttribute("type", "password");
          await page
            .getByRole("button", { name: "Show fixture value" })
            .click();
          await expect(
            page.getByRole("textbox", { name: "fixture value" }),
          ).toHaveValue("fixture-42");
          await expect(masked).toHaveAttribute("type", "password");
          await page
            .getByRole("button", { name: "Run installed action" })
            .click();
          await page.getByRole("button", { name: "Try again" }).click();
          await expect(
            page.getByRole("button", { name: "Completed" }),
          ).toBeVisible();
        }
        await checkDangerConfirmation(page, html);
        if (html) {
          await page.goto(new URL("?locale=fr", fixture.url).href, {
            waitUntil: "commit",
          });
          await expect(
            page.getByRole("button", {
              name: "Dites-nous comment nous pouvons vous aider",
            }),
          ).toBeVisible();
          await page.getByRole("button", { name: "Open confirmation" }).click();
          await expect(
            page
              .getByRole("alertdialog")
              .getByRole("button", { name: "Confirm deletion" }),
          ).toBeVisible();
        }
      } finally {
        await fixture.close();
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
}
