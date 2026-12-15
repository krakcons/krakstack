---
slug: lint-format
locale: en
title: Lint & Format Config
description: Production-ready Bun formatter and Oxlint configuration for KrakStack projects, including vendored anti-slop rules, Tailwind class sorting, and React/TypeScript correctness checks.
section: configuration
order: 92
---

## Overview

`lint-format` installs root-level Bun formatter and Oxlint configuration for KrakStack projects. It includes editable source for KrakStack's Oxlint plugin, initially based on anti-slop's opinionated rules for rejecting low-evidence TypeScript and JavaScript patterns. The plugin is vendored so each project can inspect, customize, and extend its rules.

## Included Files

- `bunfig.toml` — Bun formatter config with 80-column formatting, package key sorting, and Tailwind CSS class sorting
- `.oxlintrc.json` — Oxlint config for React, TypeScript, browser, Node, and the vendored plugin
- `tools/oxlint/anti-slop/` — editable Oxlint plugin source and shared rule utilities

## Choices

- Vendors plugin source instead of coupling projects to a fixed lint package release
- Enables all anti-slop rules as errors
- Ignores installed agent tooling and the plugin source itself
- Uses Bun's built-in formatter with settings in the `[fmt]` section of `bunfig.toml`; no formatter dependency or package script is needed
- Enables `sortTailwindcss` for shadcn/Tailwind projects
- Disables `eslint/require-yield` because Effect uses generator functions as a DSL
- Enables Vitest globals only in test files

## Usage

Use Bun 1.4.4 or later. Install the registry item:

```bash
bunx shadcn@latest add @krak-stack/lint-format
```

If you already have a `bunfig.toml`, merge its existing sections with the supplied `[fmt]` section rather than replacing unrelated settings.

Format directly with Bun:

```bash
bun fmt
```

Run checks locally or in CI:

```bash
bun fmt --check
bunx oxlint
```
