# Project-Specific Agent Instructions

## Releases

- Prefer patch releases by default, including component additions and API changes. Use a minor or major bump only when explicitly requested by the user.
- Use Changesets to record release notes and apply version bumps; do not manually edit package versions.

## Language Lists

- In the UI language switcher, always display language names in their own language (autonyms), regardless of the active UI locale: use `English` and `Français`, never `Anglais` or `French`. This includes message overrides and helps users find a familiar language. Surrounding labels should still follow the UI locale. Editing-locale selectors may display language names translated into the user's UI language.

## Registry Metadata

- Edit each item's shadcn `registry-item.json` beside its feature. Use `react/registry-item.json` or `html/registry-item.json` for renderer-specific items. `registry.catalog.json` lists the manifest paths in display order; the root `registry.json` is generated.
- Keep feature `description.en.md` and `description.fr.md` as plain Markdown. Put their bilingual `title` and `description`, shared `section` and `order`, and optional `install` metadata under `meta` in the item manifest. Do not list package-only items in `registry.catalog.json`.
- When changing a registry item, set its source `meta.updatedAt` value to the current date in `YYYY-MM-DD` format.
- When adding a registry item, set both `meta.createdAt` and `meta.updatedAt` to the current date in `YYYY-MM-DD` format.
- Run `bun run registry:build` after changing registry source or metadata so generated registry artifacts stay current.

## Multi-platform Components

- Follow the [multi-platform component style guide](docs/multi-platform-component-style.md) for file layout, platform exports, and registry docs.

## End-to-End Services

- Follow the [end-to-end service guide](docs/end-to-end-services.md) for service boundaries, root API registration, and client integration. Use Docs as the read-only example and Assets as the authenticated workflow example.
