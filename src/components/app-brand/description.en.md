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

AppBrand is non-interactive on both platforms. Wrap it in an anchor or, in React, a TanStack Router `Link` when it should navigate. Pass the icon as a React `icon` prop or an Effect UI HTML `icon` slot.
