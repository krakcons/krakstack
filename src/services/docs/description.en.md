# Docs

Write Markdown in `public/content/<locale>/<slug>.md`. Add `DocsApiGroup` to the application's root API and bind `Docs.apiHandlers` with `HttpApiBuilder.group`. Provide `Docs.layer({ contentDir })` to the handlers. This exposes the Docs endpoints in the app's Scalar reference. Use the React or Effect UI HTML renderer for the page.

To document components, libraries, or services from their source folders, see [Registry Items](/docs/docs/registry-items).
