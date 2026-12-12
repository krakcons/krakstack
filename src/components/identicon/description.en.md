---
slug: identicon
path: /docs/identicon
title: Identicon
description: Turn a stable ID into a small SVG icon without an image request.
order: 862
locale: en
section: components
type: reference
updatedAt: "2026-12-12"
---

# Identicon

Use `Identicon` to give a user, team, or project a recognizable graphic without a profile image. It renders inline SVG with no image request or avatar-generation library. It does not load images or manage fallbacks.

Pass a stable public ID as `seed` rather than a name or email. The same seed and variant produce the same graphic in React and Effect UI HTML. The graphic is not guaranteed to be unique.

- `geometric` (default): four tiles with bold colors and geometric shapes.
- `pixel`: a mirrored 5×5 grid.
- `rings`: concentric rings, offset layers, or a ring with a small satellite.
- `user`: a simple silhouette with seeded head shapes, necklines, and colors.
- `bot`: a blocky robot head with seeded eyes, antenna, and colors.
- `face`: just eyes, a mouth, and optional glasses, with no head outline or hair.

Pass `animated` to tilt the artwork on hover. The `bot` and `face` variants also squint. Motion is off by default and respects the system’s reduced-motion preference. Hover over the preview icons to try it. When using the npm package, import `@krak-stack/registry/tailwind.css` in your Tailwind entry stylesheet to include the motion styles.

`size` sets the width and height in pixels and defaults to 32. Use `className` to style the SVG. The graphic is decorative by default; pass a localized `label` when it conveys information that nearby text does not provide.
