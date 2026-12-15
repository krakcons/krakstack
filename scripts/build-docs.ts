import { writeDocsItems } from "@/services/docs/registry";
import { loadRegistryDocsPages } from "./collect-docs";

const pages = await loadRegistryDocsPages();
await writeDocsItems("public/content", pages);
console.log(`Published ${pages.length} localized registry Markdown files.`);
