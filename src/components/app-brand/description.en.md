---
slug: app-brand
path: /docs/app-brand
title: App Brand
description: Show an application name, subtitle, and icon or logo in app navigation.
order: 4
locale: en
section: components
type: reference
---

# App Brand

Use `AppBrand` for consistent branding in headers and sidebars. Supply a Lucide icon or `imageSrc`, a label, and a subtitle. Set `variant="sidebar"` to hide the text when the sidebar collapses to icons.

Use `to` for a TanStack Router link, with the same `params` and `search` props as `Link`. Use `href` for a regular anchor or `to={null}` for non-interactive branding.
