---
title: Longhorn
description: Install Longhorn and manage recurring storage backups with Alchemy.
section: providers
order: 182
type: how-to
slug: provider-longhorn
locale: en
install:
  packages:
    [
      "@krak-stack/registry",
      "alchemy@2.0.0-beta.88",
      "@alchemy.run/kubernetes@2.0.0-beta.88",
      "effect@^4.2.0",
    ]
  registryItem: provider-longhorn
  imports: { "@/lib/providers/longhorn": "@krak-stack/registry/providers/longhorn" }
---

# Longhorn

Use `Longhorn` to install Helm chart `1.12.0` and `RecurringJob` to define a
backup schedule. Register `Kubernetes.providers()`; no separate provider layer
is needed.

<!-- service-setup -->

Configure a backup target and assign the job's group to the volumes you want
to back up. If Helm already manages the job through `extraObjects`, don't
declare the same object as a standalone `RecurringJob` without first planning
the ownership transfer.

The binding includes all CRDs served by the pinned chart, including `Volume`,
`BackupTarget`, and `Setting`. `Setting` takes `fields: { value }` because the
CRD puts `value` at the manifest root, not under `spec`. `LonghornValuesSchema`
validates common persistence and backup-target options; other chart options
pass through. See the
[upstream values](https://github.com/longhorn/longhorn/blob/v1.12.0/chart/values.yaml).
