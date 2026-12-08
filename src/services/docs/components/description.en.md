---
slug: docs
locale: en
title: Docs
description: Render and search localized public Markdown.
section: libraries
order: 670
---

# Docs

Write Markdown in `public/content/<locale>/<slug>.md`. Add `DocsApiGroup` to the application's root API and bind `Docs.apiHandlers` with `HttpApiBuilder.group`. Provide `Docs.layer({ contentDir })` to the handlers. This exposes the Docs endpoints in the app's Scalar reference. Use the React or Effect UI HTML renderer for the page.
