---
"@krak-stack/registry": patch
---

Use the shared Support model for React forms, pages, and dialogs. The React preview uses the public dialog. Add themed React and Effect UI HTML Field components and use them for Support’s message and reply email.

Show Support’s inline schema errors instead of native browser validation popups in both renderers, and mark invalid controls with the theme’s destructive border color.

Show separate inline validation messages for the support message and reply email.

Share Field’s web styles in plain CSS. Both renderers accept a `className` on the control, and Tailwind utilities can override the defaults without a class-merging dependency.
