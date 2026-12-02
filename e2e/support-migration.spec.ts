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

const openFixture = async (root: string, cacheDir?: string) => {
  const server = await createViteServer({
    root,
    cacheDir,
    configFile: false,
    plugins: [tailwind(), react()],
    resolve: { alias: { "@": join(root, "src") } },
    optimizeDeps: {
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

const installSource = async (root: string) => {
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
        "@krak-stack/support-dialog",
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

test("the Effect UI HTML preview can dismiss, validate and retry", async ({
  page,
}, testInfo) => {
  const fixture = await openFixture(repo, testInfo.outputPath("vite"));
  try {
    await checkSupport(
      page,
      new URL("e2e/fixtures/support-html.html", fixture.url).href,
    );
  } finally {
    await fixture.close();
  }
});

for (const method of ["npm tarball", "shadcn source"] as const) {
  test(`Support works in a standalone app installed from the ${method}`, async ({
    page,
  }) => {
    test.skip(
      process.env.TEST_SUPPORT_INSTALLS !== "1",
      "Run bun run test:support-migration to check clean installs",
    );
    test.setTimeout(240_000); // Includes dependency installation, not browser assertions.
    const root = await mkdtemp(join(tmpdir(), "krak-support-"));
    try {
      await mkdir(join(root, "src"));
      await writeFile(
        join(root, "package.json"),
        JSON.stringify({
          name: "support-migration-fixture",
          private: true,
          type: "module",
          dependencies: {
            "@base-ui/react": "1.5.0",
            "class-variance-authority": "0.7.1",
            cn: "0.3.0",
            effect: "4.2.0",
            "lucide-react": "^1.18.0",
            react: "19.2.7",
            "react-dom": "19.2.7",
            tailwindcss: "^4.3.1",
            "tw-animate-css": "1.4.0",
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
      const packaged = method === "npm tarball";
      if (packaged) {
        const tarball = join(root, "registry.tgz");
        await run(
          "bun",
          ["pm", "--cwd", "packages/registry", "pack", "--filename", tarball],
          { cwd: repo, timeout: 90_000 },
        );
        await run(
          "npm",
          [
            "install",
            "--no-audit",
            "--no-fund",
            "--ignore-scripts",
            "--legacy-peer-deps",
            tarball,
          ],
          { cwd: root, timeout: 90_000 },
        );
        const css = await readFile(join(root, "support.css"), "utf8");
        await writeFile(
          join(root, "support.css"),
          `@import "@krak-stack/registry/tailwind.css";\n${css}`,
        );
      } else {
        // A shadcn app already has the helper referenced by its utils alias.
        await mkdir(join(root, "src/lib"));
        await writeFile(
          join(root, "src/lib/utils.ts"),
          'export { cn } from "cn";\n',
        );
        await installSource(root);
      }
      await writeFile(
        join(root, "index.html"),
        '<!doctype html><html lang="en"><body><div id="root"></div><script type="module" src="/main.jsx"></script></body></html>',
      );
      await writeFile(
        join(root, "main.jsx"),
        `
        import { createRoot } from "react-dom/client";
        import { SupportDialog } from ${JSON.stringify(packaged ? "@krak-stack/registry/support" : "./src/components/support")};
        import "./support.css";
        let attempts = 0;
        createRoot(document.getElementById("root")).render(
          <SupportDialog locale="en" onSubmit={() => {
            if (++attempts === 1) throw new Error("Fixture delivery failure");
          }} />
        );
      `,
      );
      const fixture = await openFixture(root);
      try {
        await checkSupport(page, fixture.url);
      } finally {
        await fixture.close();
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
}
