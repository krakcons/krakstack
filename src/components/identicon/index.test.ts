import { describe, expect, it } from "@effect/vitest";
import { identiconArtwork } from "./index";

describe("identiconArtwork", () => {
  it("uses geometric artwork by default", () => {
    expect(identiconArtwork("project-204")).toEqual(
      identiconArtwork("project-204", "geometric"),
    );
  });

  it.each(["geometric", "pixel", "rings", "user", "bot", "face"] as const)(
    "generates repeatable %s artwork with variation across seeds",
    (variant) => {
      const first = identiconArtwork("project-204", variant);
      expect(first).toEqual(identiconArtwork("project-204", variant));
      expect(first.paths).not.toEqual(
        identiconArtwork("project-391", variant).paths,
      );
    },
  );

  it("mirrors filled cells around the center of the pixel grid", () => {
    const { d } = identiconArtwork("project-204", "pixel").paths[0];
    const cells = [...d.matchAll(/M(\d+) (\d+)h4v4h-4z/g)];

    expect(cells.length).toBeGreaterThan(0);
    for (const [, x, y] of cells) {
      expect(d).toContain(`M${28 - Number(x)} ${y}h4v4h-4z`);
    }
  });

  it("varies user necklines, not just head shapes and colors", () => {
    const necklines = new Set(
      Array.from(
        { length: 32 },
        (_, index) => identiconArtwork(`person-${index}`, "user").paths[1].d,
      ),
    );
    expect(necklines.size).toBe(4);
  });

  it("generates ring compositions with different numbers of layers", () => {
    const layerCounts = new Set(
      Array.from(
        { length: 32 },
        (_, index) => identiconArtwork(`rings-${index}`, "rings").paths.length,
      ),
    );
    expect(layerCounts).toEqual(new Set([3, 4, 5]));
  });
});
