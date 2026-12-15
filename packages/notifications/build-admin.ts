import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { resolve } from "node:path";

const root = import.meta.dir;
const output = resolve(root, "dist");
const declarationsRoot = resolve(output, ".admin-declarations");
for (const directory of [
  declarationsRoot,
  resolve(output, "admin-ui"),
  resolve(output, "admin/client"),
  resolve(output, "components"),
]) {
  rmSync(directory, { recursive: true, force: true });
}

const compile = Bun.spawnSync({
  cmd: ["bunx", "tsc", "-p", resolve(root, "tsconfig.admin.build.json")],
  cwd: root,
  stdout: "inherit",
  stderr: "inherit",
});
if (!compile.success) process.exit(compile.exitCode);

// Keep only this package's declarations. Shared primitives stay owned by registry.
const declarations = resolve(declarationsRoot, "packages/notifications/src");
for (const entry of new Bun.Glob("**/*.d.ts").scanSync(declarations)) {
  const source = resolve(declarations, entry);
  if (readFileSync(source, "utf8").includes('"@/'))
    throw new Error(`Private source alias leaked into ${entry}`);
  const destination = resolve(output, entry);
  mkdirSync(resolve(destination, ".."), { recursive: true });
  cpSync(source, destination);
}
rmSync(declarationsRoot, { recursive: true, force: true });

const sourceRoot = resolve(root, "../../src");
const sourceAlias: Bun.BunPlugin = {
  name: "krakstack-primitives",
  setup(build) {
    build.onResolve({ filter: /^@\// }, ({ path }) => {
      const base = resolve(sourceRoot, path.slice(2));
      const source = [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        resolve(base, "index.ts"),
        resolve(base, "index.tsx"),
      ].find(
        (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
      );
      return source ? { path: source } : undefined;
    });
  },
};
const components = [
  ...new Bun.Glob("components/*/react/index.{ts,tsx}").scanSync({
    cwd: resolve(root, "src"),
    onlyFiles: true,
  }),
];
const result = await Bun.build({
  entrypoints: [
    ...components,
    "admin/client/atoms.ts",
    "admin/client/hooks.ts",
  ].map((entry) => resolve(root, "src", entry)),
  outdir: output,
  root: resolve(root, "src"),
  naming: { entry: "[dir]/[name].js", chunk: "admin-ui/[name]-[hash].js" },
  splitting: true,
  packages: "external",
  target: "browser",
  jsx: { development: false },
  plugins: [sourceAlias],
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

// Declaration bootstrap aliases must never bundle registry components or their
// provider context into this package. Both packages must share one locale context.
const javascript = result.outputs
  .map(({ path }) => readFileSync(path, "utf8"))
  .join("\n");
for (const dependency of [
  "data-table",
  "form",
  "krakstack-provider",
  "code-block",
]) {
  if (!javascript.includes(`"@krak-stack/registry/${dependency}/react"`))
    throw new Error(`Shared registry ${dependency} import was bundled or lost`);
}
if (javascript.includes("KrakstackContext"))
  throw new Error("Admin package contains a duplicate registry locale context");
