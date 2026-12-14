import { expect, it } from "@effect/vitest";
import { loadRegistryDocsPages } from "./collect-docs";

it("generates matching usage for each supported service install method", async () => {
  const pages = await loadRegistryDocsPages();
  for (const locale of ["en", "fr"]) {
    const setup = (slug: string) =>
      pages.find((page) => page.slug === slug && page.locale === locale)
        ?.serviceSetup;
    expect(setup("service-s3")?.usage).toContain(
      "@krak-stack/registry/service-s3",
    );
    expect(setup("service-s3")?.sourceUsage).toContain("@/services/s3");
    expect(setup("events")?.usage).toContain("@krak-stack/registry/events");
    expect(setup("events")?.sourceUsage).toContain("@/services/events");
    expect(setup("workflow-layer")?.usage).toContain(
      "workflowEngineLayer.pipe",
    );
    expect(setup("workflow-layer")?.packageCommand).toBeUndefined();
  }
});
