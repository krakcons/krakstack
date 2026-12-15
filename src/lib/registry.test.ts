import { describe, expect, it } from "@effect/vitest";

import {
  getConditionalLayerDependencies,
  getExternalRegistryDependencies,
  getLayerDependencies,
  getPackageDependencies,
  getRegistryGroup,
  getRegistryItem,
  getRegistryItemMeta,
  isRegistryItemNew,
  registryItems,
} from "./registry";

describe("getLayerDependencies", () => {
  it("reads declared layers from the generated registry item", () => {
    expect(
      getLayerDependencies("workflow-layer", getRegistryItem("workflow-layer")),
    ).toEqual(["cluster-sharding", "cluster-message-storage"]);
  });

  it("includes npm-only package requirements without adding a registry item", () => {
    expect(getRegistryItem("assets")).toBeUndefined();
    expect(getLayerDependencies("assets")).toEqual([
      "sql-client",
      "s3-credentials",
      "http-client",
    ]);
    expect(getConditionalLayerDependencies("assets")).toContainEqual({
      dependency: "clamav",
      when: "asset-scanning",
    });
  });

  it("keeps persistence and subscriber layers conditional for Events", () => {
    const events = getRegistryItem("service-events");
    expect(getLayerDependencies("service-events", events)).toEqual(["otlp"]);
    expect(getLayerDependencies("events")).toEqual(["otlp"]);
    const expected = [
      { dependency: "sql-client", when: "event-storage" },
      { dependency: "workflow-engine", when: "event-subscribers" },
    ];
    expect(getConditionalLayerDependencies("service-events", events)).toEqual(
      expected,
    );
    expect(getConditionalLayerDependencies("events")).toEqual(expected);
    expect(getPackageDependencies("events")).toEqual([
      "@krak-stack/registry",
      "effect",
    ]);
  });

  it("lists Webhooks' host services without a source-install item", () => {
    expect(getRegistryItem("webhooks")).toBeUndefined();
    expect(getLayerDependencies("webhooks")).toEqual([
      "sql-client",
      "workflow-engine",
      "dns",
    ]);
    expect(getPackageDependencies("webhooks")).toContain(
      "@krak-stack/registry",
    );
  });
});

describe("getExternalRegistryDependencies", () => {
  it("includes primitives inherited from the selected install variant", () => {
    const html = getExternalRegistryDependencies(
      getRegistryItem("asset-table-html"),
    );
    expect(html).toContain("@effectcn/menubar");
    expect(html).not.toContain("dropdown-menu");
    const react = getExternalRegistryDependencies(
      getRegistryItem("asset-table"),
    );
    expect(react).toContain("dropdown-menu");
  });

  it("finds package-only primitives for both documentation locales", () => {
    for (const locale of ["en", "fr"]) {
      const source = `packages/notifications/src/components/contacts/description.${locale}.md`;
      const primitives = getExternalRegistryDependencies(undefined, source);
      expect(primitives).toContain("dialog");
      expect(primitives).toContain("menubar");
    }
  });
});

it("groups Effect service providers under Services", () => {
  const services = registryItems.filter(({ name }) =>
    [
      "workflow-layer",
      "embedding-layer",
      "service-opentelemetry",
      "service-cloudflare-ai-gateway",
    ].includes(name),
  );
  expect(services).toHaveLength(4);
  expect(services.map(getRegistryGroup)).toEqual([
    "Services",
    "Services",
    "Services",
    "Services",
  ]);
});

it("groups registry components under Components without a name allowlist", () => {
  const components = registryItems.filter(
    ({ name, type }) => type === "registry:component" && name !== "docs",
  );
  expect(components).not.toHaveLength(0);
  expect([...new Set(components.map(getRegistryGroup))]).toEqual([
    "Components",
  ]);
});

describe("isRegistryItemNew", () => {
  const now = new Date("2026-08-13T12:00:00.000Z");

  it("marks items created within 14 days as new", () => {
    expect(isRegistryItemNew({ meta: { createdAt: "2026-08-01" } }, now)).toBe(
      true,
    );
  });

  it("expires the badge after 14 days", () => {
    expect(isRegistryItemNew({ meta: { createdAt: "2026-07-30" } }, now)).toBe(
      false,
    );
  });

  it("rejects missing, invalid, and future dates", () => {
    expect(isRegistryItemNew({}, now)).toBe(false);
    expect(isRegistryItemNew({ meta: { createdAt: "not-a-date" } }, now)).toBe(
      false,
    );
    expect(isRegistryItemNew({ meta: { createdAt: "2026-08-14" } }, now)).toBe(
      false,
    );
  });
});

describe("getRegistryItemMeta", () => {
  it("decodes created and updated dates", () => {
    const meta = getRegistryItemMeta({
      meta: { createdAt: "2026-08-11", updatedAt: "2026-08-13" },
    });

    expect(meta?.createdAt).toEqual(new Date("2026-08-11"));
    expect(meta?.updatedAt).toEqual(new Date("2026-08-13"));
  });

  it("rejects invalid metadata dates", () => {
    expect(
      getRegistryItemMeta({
        meta: { createdAt: "2026-08-11", updatedAt: "not-a-date" },
      }),
    ).toBeUndefined();
  });
});
