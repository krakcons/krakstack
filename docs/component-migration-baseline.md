# Component migration baseline

Reference: commit `294ec12131fe69b71ad4dfe08f467bf5a2fd945a` (Support complete, before the DangerConfirmation pilot).

## Public paths

The pinned manifests are the snapshot: 107 npm export keys and 79 shadcn registry item names. To print the exact sets:

```sh
git show 294ec12:packages/registry/package.json | jq -r '.exports | keys[]'
git show 294ec12:registry.json | jq -r '.items[].name' | sort
```

## Tests

- Support: 10 focused tests and all three browser scenarios passed (npm tarball, shadcn source install, and Effect UI HTML).
- Workspace `bun run test`: 854 passed, 132 skipped, and 6 failed. The KrakStack Provider package test file also failed to load. This run was started before the DangerConfirmation changes.

Failures to track separately: notifications-admin exports and delivery preview, time picker, timezone select, Agent preview, DataTable preview, and the KrakStack Provider package suite. This run records the baseline; it does not establish that those failures are deterministic.

## DangerConfirmation contract

- npm: `@krak-stack/registry/danger-confirmation/react`
- shadcn: `@krak-stack/danger-confirmation` → `@/components/ui/danger-confirmation` in the standard alias layout
- Props: controlled `open` and `onOpenChange`, React-node `title` and `description`, and async `onConfirm`. Optional `confirmation`, `locale`, `messages`, and `className` remain supported.
- If supplied, the confirmation phrase must match exactly. While pending, the dialog blocks dismissal and duplicate submission. Success requests close; failure keeps the dialog and phrase intact for a caller-initiated retry. Reopening clears the phrase.
