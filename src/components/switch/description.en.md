# Switch

Pass `animated` to slide the thumb and fade the state text and track color. By default the switch changes instantly. Reduced-motion preferences and keyboard interaction keep transitions instant.

The default switch has a rectangular thumb and shows ON or OFF. Use `variant="rounded"` for a circular thumb or `showText={false}` to hide the state text on either shape. Give every switch a stable field label, even when the state text is visible.

Use `checked` and `onCheckedChange` for controlled state, or `defaultChecked` and `name` in an ordinary form. Set the language with `KrakstackProvider` or `locale`, or pass `labels={{ on, off }}` for custom text.

Install with `bunx shadcn@latest add @krak-stack/switch-react` and import from `@/components/switch/react`. The package import is `@krak-stack/registry/switch/react`.
