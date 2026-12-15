---
slug: access
title: Access
description: Define project permissions and display them with Access Table.
order: 25
locale: en
section: libraries
type: reference
updatedAt: 2026-12-14
install:
  registryItem: access
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: { "@/lib/access": "@krak-stack/registry/access" }
---

# Access

Access is a server-side role and permission library. It answers **what a caller is allowed to do**, not **who the caller is**. Your authentication provider verifies the session or API key and the caller’s organization. Access uses the effective grants supplied by that provider to check operations.

<!-- service-setup -->

## Define roles and check a permission

A **permission** names an operation, such as `course:read`. A **role** groups permissions. Access qualifies each grant with its project name, so `courses:course:read` is distinct from a grant with the same action in another project.

In your server middleware, provide `CurrentActor` with the verified `actor`, `organizationId`, and `permissions`. For sessions, `permissionsForRoles` computes the union of grants from the actor’s verified roles; unknown roles grant nothing. For API keys, supply the key’s verified effective grants instead of deriving them from roles. A missing grant fails the policy with `Forbidden`.

Never use organization IDs or grants supplied by the browser as proof of access. A grant does not prove ownership of a particular record. Require an organization when the operation needs one and scope the data query to that verified organization.

## Compose with another library

`Access.merge(AssetsAccess)` adds the [Assets](/docs/assets) grants to matching local roles while preserving existing grants and permission namespaces. It does not import new roles or update API-key grants. Pass `{ roles: { librarian: "admin" } }` as the second argument if the role names differ, or map a role to `null` to skip it.

Use the merged definition to calculate session grants before supplying `CurrentActor`. See [Access Table](/docs/access-table) to display role and API-key permissions as a read-only reference.

## Scope a role to a resource

Use `defineResourceAccess` for roles assigned to individual resources:

```ts
import { defineResourceAccess } from "@krak-stack/registry/access";

const ResourceAccess = defineResourceAccess({
  resources: {
    group: { roles: { viewer: ["learner:read"] } },
    course: { roles: { editor: ["course:update"] } },
  },
  loadRoles: (lookup) => assignments.listRoles(lookup),
});

const readGroupRoster = (id: string) =>
  ResourceAccess.permission("learner:read", { type: "group", id });
```

The lookup must return only roles assigned to that user for the exact resource in the verified organization. Resource checks do not use project-wide grants and deny API keys. They do not add grants to `CurrentActor.permissions`. For list endpoints, scope the data query separately.

To bind grants to an organization membership instead of a user account, use `rolesFromAssignments` as your role lookup:

```ts
import { rolesFromAssignments } from "@krak-stack/registry/access";

const loadRoles = rolesFromAssignments({
  resolveMemberId: ({ organizationId, userId }) =>
    memberships.findActiveId({ organizationId, userId }),
  loadAssignments: ({ organizationId, memberId, resource }) =>
    roleAssignments.list({ organizationId, memberId, resource }),
});
```

Return `null` when there is no active membership. Each assignment contains `{ organizationId, memberId, resource, roleId }`, where `roleId` is a key in that resource type’s `roles`. Access only accepts assignments matching the verified membership, organization, and exact resource. The application owns storage and must resolve the current membership from trusted data, not from a browser-supplied ID.
