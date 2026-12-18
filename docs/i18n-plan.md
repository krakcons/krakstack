# JSON-first i18n plan

Use bundled JSON as the default for apps and libraries. Add a shared formatter and Effect Schema validation first. Add PostgreSQL only when translations need to change without a rebuild.

## Catalogs and formatting

- Start with one catalog (a JSON map of keys to messages) per locale. Keep the site's `src/messages/en.json` and `src/messages/fr.json` as the default catalogs. Add namespaces only when groups such as `assets` need to load or publish independently.
- Use [ICU MessageFormat](https://formatjs.github.io/docs/core-concepts/icu-syntax/) for the pilot. It keeps plural and select variants inside one message. Use i18next's native syntax only if compatibility with i18next tools becomes a requirement.
- Use Effect Schema to validate the catalog shape. In CI, parse the messages, check English and French key coverage, and verify that translated messages use compatible arguments. Generate types from the English catalog to preserve typed message keys and arguments if the site moves off Paraglide's generated functions.

## Client usage

- **App screens:** Bind a validated catalog to the active locale and use a synchronous, typed `t(key, args)` from either renderer. Start with imported JSON. If catalogs are loaded remotely later, resolve them in the route loader or provider before rendering, never per message.
- **Library components:** Define the message keys in `<Component>MessagesSchema` and infer the `<Component>Messages` type from it. Keep the default copy in bundled JSON. A shared adapter validates the catalogs, resolves the locale, and merges overrides into a typed messages object. Both renderers can keep using `labels.save` and callers can keep passing `locale` and `messages`.

For example, `EditableTextMessagesSchema` already defines `save`, `cancel`, and the other labels. Keep `editableTextMessages(locale, messages)` as the entry point; replace its inline `defaultMessages` with bundled catalogs and let the adapter apply the existing override order: built-in defaults, base-language overrides, then exact-locale overrides. For dynamic messages, keep formatting arguments typed and format them when the values are available.

## Keep client payloads small

- Keep library JSON next to the component that uses it. A small component can ship both default locales with its own code so rendering stays synchronous. Avoid a shared import that pulls in every component's translations.
- For larger app catalogs, load only the active locale and the message groups required by the route. Split JSON by feature once whole-locale files become too large. Reuse the loaded catalogs for SSR and hydration, and share cached loads across routes that use the same catalog. Load a fallback catalog only if needed.
- JSON chunks are loaded as a whole. If route-level splitting still ships substantially more copy than Paraglide, keep Paraglide for those app messages or compile JSON to statically imported per-message exports. Compare initial client bytes and requests during the pilot before choosing.

## Rollout

1. **Pilot in one library component.** Bundle English and French JSON defaults and use the shared formatter. Keep the existing [`locale` and `messages` conventions](multi-platform-component-style.md#forms-and-validation): components use the host locale and callers can override copy. Resolve regional locales through their base language before falling back to English.
2. **Try one group of site messages.** Reuse the formatter and validation, then decide whether migrating more of the site is worthwhile. Keep Paraglide responsible for localized URLs, SSR locale selection, and cookie/browser-language fallback during the pilot. Keep using [`LocaleContext`](../src/lib/localization/description.en.md) for Effect API requests.
3. **Add PostgreSQL when needed.** Use `SqlClient` and `SqlSchema` to load the same catalog shape from a `jsonb` row per locale, or per namespace and locale if namespaces are in use. For editable copy, layer validated database overrides over bundled defaults. Add revision checks if multiple editors can publish changes.
