import {
  CurrentActor,
  Forbidden,
  defineProjectAccess,
  withPolicy,
} from "@/lib/access";
import { Effect } from "effect";

const Access = defineProjectAccess({
  project: "courses",
  permissions: ["course:read", "course:update"],
  roles: {
    member: ["course:read"],
    admin: ["course:read", "course:update"],
  },
});

// Resolve the organization for a course query only after checking the grant.
export const courseReadScope = CurrentActor.pipe(
  Effect.flatMap(({ organizationId }) =>
    organizationId
      ? Effect.succeed({ organizationId })
      : Effect.fail(new Forbidden()),
  ),
  withPolicy(Access.permission("course:read")),
);

// For sessions, compute grants only from roles verified for this organization.
export const grantsForSession = (verifiedRoles: readonly string[]) =>
  Access.permissionsForRoles(verifiedRoles);
