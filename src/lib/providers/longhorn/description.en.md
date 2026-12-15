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
