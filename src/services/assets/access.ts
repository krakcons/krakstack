import {
  CurrentActor,
  defineProjectAccess,
  principalId,
} from "../../lib/access/index.js";
import { Effect, Option } from "effect";
import { HttpApiError } from "effect/http-api";
import { AssetPermissionSchema, type AssetPermission } from "./api.schema.js";

/** An omitted operation grants no access. Values identify required permissions. */
export type AssetsPermissionMatrix = Readonly<
  Partial<Record<AssetPermission, string>>
>;

const fromMatrix = (matrix: AssetsPermissionMatrix) => {
  const grants = AssetPermissionSchema.literals.flatMap((operation) => {
    const required = matrix[operation];
    return required === undefined ? [] : [{ operation, required }];
  });
  return {
    resolve: Effect.gen(function* () {
      const current = yield* Effect.serviceOption(CurrentActor);
      if (Option.isNone(current))
        return yield* new HttpApiError.Unauthorized({});
      const { actor, organizationId, permissions } = current.value;
      if (!organizationId) return yield* new HttpApiError.Forbidden({});
      return {
        actorId: principalId(actor),
        organizationId,
        permissions: grants.flatMap(({ operation, required }) =>
          permissions.has(required) ? [operation] : [],
        ),
      };
    }),
  };
};

const actions = [
  "asset:list",
  "asset:read",
  "asset:create",
  "asset:update",
  "asset:delete",
] as const;
const roles = {
  owner: actions,
  admin: actions,
  member: ["asset:list", "asset:read"],
} as const;
const access = defineProjectAccess({
  project: "assets",
  permissions: actions,
  roles,
});

export type AssetsAuthorization = ReturnType<typeof fromMatrix>;

/** Adapts verified request grants to organization-wide Assets permissions. */
export const AssetsAccess = {
  ...access,
  ...fromMatrix({
    list: access.qualify("asset:list"),
    read: access.qualify("asset:read"),
    create: access.qualify("asset:create"),
    update: access.qualify("asset:update"),
    delete: access.qualify("asset:delete"),
  }),
  /** Use the exact permission identifiers supplied by a custom actor provider. */
  fromMatrix,
} as const;
