import { mkdir, rename, rm } from "node:fs/promises";
import { dirname } from "node:path";
import { loadRegistryDocsPages } from "./collect-docs";

const output = "public/content/_registry";
const staging = "tmp/registry-markdown";
const pages = await loadRegistryDocsPages();
const routes = new Set<string>();

for (const { locale, slug, legacySlugs } of pages) {
  for (const route of [slug, ...(legacySlugs ?? [])]) {
    const key = `${locale}/${route}`;
    if (routes.has(key)) throw new Error(`Duplicate docs route ${key}`);
    routes.add(key);
  }
  if (await Bun.file(`public/content/${locale}/${slug}.md`).exists()) {
    throw new Error(
      `Generated docs collide with hand-written docs: ${locale}/${slug}.md`,
    );
  }
}

await rm(staging, { recursive: true, force: true });
await mkdir(staging, { recursive: true });
for (const { locale, slug, sourceFile, source, ...metadata } of pages) {
  const file = `${staging}/${locale}/${slug}.md`;
  const frontmatter = Object.entries({ ...metadata, editSource: sourceFile })
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n");
  await mkdir(dirname(file), { recursive: true });
  await Bun.write(
    file,
    `---\n${frontmatter}\n---\n\n# ${metadata.title}\n\n${source.trim()}\n`,
  );
}
await rm(output, { recursive: true, force: true });
await rename(staging, output);
console.log(`Published ${pages.length} localized registry Markdown files.`);
