import { Context, Effect, Schema } from "effect";

export type UserActor = {
  readonly type: "user";
  readonly userId: string;
  readonly organizationId: string | null;
  readonly roles: ReadonlyArray<string>;
};

export type ApiKeyOwner =
  | (Omit<UserActor, "type"> & { readonly type: "user" })
  | { readonly type: "organization"; readonly organizationId: string };

export type ApiKeyActor = {
  readonly type: "apiKey";
  readonly apiKeyId: string;
  readonly owner: ApiKeyOwner;
};

export type Actor = UserActor | ApiKeyActor;

export type CurrentActor = {
  readonly actor: Actor;
  readonly organizationId: string | null;
  readonly permissions: ReadonlySet<string>;
};

// Keep the existing Auth SDK key so its verified context works unchanged.
export const CurrentActor = Context.Service<CurrentActor>(
  "@krak-stack/auth/CurrentActor",
);

export const principalId = (actor: Actor) =>
  actor.type === "user" ? actor.userId : actor.apiKeyId;

export class Forbidden extends Schema.TaggedError<
  Forbidden,
  { readonly brand: unique symbol }
>()(
  "Forbidden",
  {},
  {
    identifier: "Forbidden",
    title: "Forbidden",
    description: "The authenticated actor lacks a required permission.",
    httpApiStatus: 403,
  },
) {}

export type Policy<E = never, R = never> = Effect.Effect<
  void,
  Forbidden | E,
  CurrentActor | R
>;

export const policy = <E, R>(
  predicate: (actor: CurrentActor) => Effect.Effect<boolean, E, R>,
): Policy<E, R> =>
  CurrentActor.pipe(
    Effect.flatMap(predicate),
    Effect.flatMap((allowed) =>
      allowed ? Effect.void : Effect.fail(new Forbidden()),
    ),
  );

export const permission = (required: string): Policy =>
  policy(({ permissions }) => Effect.succeed(permissions.has(required)));

export const hasPermission = (
  grants: readonly string[] | ReadonlySet<string>,
  required: string,
) => {
  for (const grant of grants) {
    if (grant === required) return true;
  }
  return false;
};

export const all = <E, R>(
  ...policies: readonly [Policy<E, R>, ...Array<Policy<E, R>>]
): Policy<E, R> => Effect.all(policies, { concurrency: 1, discard: true });

export const any = <E, R>(
  ...policies: readonly [Policy<E, R>, ...Array<Policy<E, R>>]
): Policy<E, R> => Effect.firstSuccessOf(policies);

export const withPolicy =
  <E, R>(check: Effect.Effect<void, E, R>) =>
  <A, E2, R2>(effect: Effect.Effect<A, E2, R2>) =>
    Effect.andThen(check, effect);

export type ResourceScope<Type extends string = string> = {
  readonly type: Type;
  readonly id: string;
};

export type ResourceRoleLookup<Type extends string = string> = {
  readonly organizationId: string;
  readonly userId: string;
  readonly resource: ResourceScope<Type>;
};

export type ResourceAssignmentLookup<Type extends string = string> = {
  readonly organizationId: string;
  readonly memberId: string;
  readonly resource: ResourceScope<Type>;
};

export type ResourceRoleAssignment<Type extends string = string> =
  ResourceAssignmentLookup<Type> & { readonly roleId: string };

/** Adapt membership-bound assignments to the resource role lookup. */
export const rolesFromAssignments =
  <Type extends string, E, R, E2, R2>(source: {
    readonly resolveMemberId: (
      actor: Pick<ResourceRoleLookup, "organizationId" | "userId">,
    ) => Effect.Effect<string | null, E, R>;
    readonly loadAssignments: (
      lookup: ResourceAssignmentLookup<Type>,
    ) => Effect.Effect<readonly ResourceRoleAssignment<Type>[], E2, R2>;
  }) =>
  ({ organizationId, userId, resource: { type, id } }: ResourceRoleLookup<Type>) =>
    Effect.gen(function* () {
      const memberId = yield* source.resolveMemberId({ organizationId, userId });
      if (!memberId) return [];
      const assignments = yield* source.loadAssignments({
        organizationId, memberId, resource: { type, id },
      });
      return assignments.flatMap((assignment) =>
        assignment.organizationId === organizationId &&
        assignment.memberId === memberId &&
        assignment.resource.type === type &&
        assignment.resource.id === id
          ? [assignment.roleId]
          : [],
      );
    });

type ResourceDefinitions = Readonly<Record<string, {
  readonly roles: Readonly<Record<string, readonly string[]>>;
}>>;
type ResourceRoles = ResourceDefinitions[string]["roles"];
type RoleActions<Roles extends ResourceRoles> = Roles[keyof Roles][number];
type PermissionResource<Action extends string> =
  Action extends `${infer Resource}:${string}` ? Resource : Action;
type PermissionAction<Action extends string, Resource extends string> =
  Action extends `${Resource}:${infer Value}` ? Value : Action extends Resource ? Action : never;

export type ResourceAccessLabels<Action extends string, Role extends string> = {
  readonly roles: Readonly<Record<Role, string>>;
  readonly permissions: {
    readonly [Resource in PermissionResource<Action>]: {
      readonly label: string;
      readonly actions: Readonly<Record<PermissionAction<Action, Resource>, string>>;
    };
  };
};

/** Define display labels from a resource catalog without loading role assignments. */
export const defineResourceAccessLabels = <const Roles extends ResourceRoles>(
  _catalog: { readonly roles: Roles },
  labels: NoInfer<ResourceAccessLabels<RoleActions<Roles>, Extract<keyof Roles, string>>>,
) => labels;

type ResourceType<Resources> = Extract<keyof Resources, string>;
type ResourcePermissionArgs<Resources extends ResourceDefinitions> = {
  [Type in ResourceType<Resources>]: [
    action: Resources[Type]["roles"][keyof Resources[Type]["roles"]][number],
    resource: ResourceScope<Type>,
  ];
}[ResourceType<Resources>];

/** Define exact-resource policies independently of project-wide grants. */
export const defineResourceAccess = <
  const Resources extends ResourceDefinitions,
  E,
  R,
>(options: {
  readonly resources: Resources;
  readonly loadRoles: (
    lookup: ResourceRoleLookup<NoInfer<ResourceType<Resources>>>,
  ) => Effect.Effect<readonly string[], E, R>;
}) => {
  const grants = new Map(Object.entries(options.resources).map(([type, { roles }]) =>
    [type, new Map(Object.entries(roles))] as const,
  ));
  return {
    catalog: <Type extends ResourceType<Resources>>(type: Type) => {
      const { roles } = options.resources[type];
      return { type, roles, actions: [...new Set(Object.values(roles).flat())] };
    },
    permission: (...[action, { type, id }]: ResourcePermissionArgs<Resources>): Policy<E, R> =>
      policy(({ actor, organizationId }) => {
        if (
          actor.type !== "user" ||
          !organizationId ||
          actor.organizationId !== organizationId ||
          !id
        ) return Effect.succeed(false);

        const roles = grants.get(type);
        if (!roles) return Effect.succeed(false);
        return options.loadRoles({ organizationId, userId: actor.userId, resource: { type, id } })
          .pipe(Effect.map((assigned) =>
            assigned.some((roleId) => roles.get(roleId)?.includes(action) === true),
          ));
      }),
  };
};

type RoleGrants<Role extends string, Grant extends string> = {
  readonly roleNames: readonly Role[];
  readonly permissionsForRoles: (
    verifiedRoles: Iterable<string>,
  ) => ReadonlySet<Grant>;
};

type RoleMapping<Role extends string, OtherRole extends string> = {
  readonly roles: Readonly<Partial<Record<Role, NoInfer<OtherRole> | null>>>;
};

export interface ProjectAccess<
  Project extends string,
  Action extends string,
  Role extends string,
  Grant extends string,
> extends RoleGrants<Role, Grant> {
  readonly project: Project;
  readonly actions: readonly Action[];
  /** Local role declarations. Merged grants are available via permissionsForRoles. */
  readonly roles: Readonly<Record<string, readonly Action[] | undefined>>;
  readonly qualify: (action: Action) => `${Project}:${Action}`;
  readonly permission: (action: Action) => Policy;
  readonly merge: <OtherRole extends string, OtherGrant extends string>(
    other: RoleGrants<OtherRole, OtherGrant>,
    options?: RoleMapping<Role, OtherRole>,
  ) => ProjectAccess<Project, Action, Role, Grant | OtherGrant>;
}

const withMerge = <
  Project extends string,
  Action extends string,
  Role extends string,
  Grant extends string,
>(
  access: Omit<ProjectAccess<Project, Action, Role, Grant>, "merge">,
): ProjectAccess<Project, Action, Role, Grant> => ({
  ...access,
  merge: <OtherRole extends string, OtherGrant extends string>(
    other: RoleGrants<OtherRole, OtherGrant>,
    options?: RoleMapping<Role, OtherRole>,
  ) => {
    const mappedGrants = new Map<string, ReadonlySet<OtherGrant>>();
    const otherRoles = new Set<string>(other.roleNames);
    for (const role of access.roleNames) {
      const mapping = options?.roles;
      const target =
        mapping && Object.hasOwn(mapping, role) ? mapping[role] : role;
      if (target != null && otherRoles.has(target)) {
        mappedGrants.set(role, other.permissionsForRoles([target]));
      }
    }
    return withMerge({
      ...access,
      permissionsForRoles: (verifiedRoles) => {
        const roles = [...verifiedRoles];
        const grants = new Set<Grant | OtherGrant>(
          access.permissionsForRoles(roles),
        );
        for (const role of roles) {
          for (const grant of mappedGrants.get(role) ?? []) grants.add(grant);
        }
        return grants;
      },
    });
  },
});

type ProjectAccessConfig<
  Project extends string,
  Actions extends readonly string[],
  Role extends string,
> = {
  readonly project: Project;
  readonly permissions: Actions;
  readonly roles: Readonly<Record<Role, readonly NoInfer<Actions[number]>[] | undefined>>;
};

/** Define application-owned roles. Role membership must come from the host. */
export const defineProjectAccess = <
  const Project extends string,
  const Actions extends readonly string[],
  const Role extends string,
>(config: ProjectAccessConfig<Project, Actions, Role>): ProjectAccess<
  Project,
  Actions[number],
  Role,
  `${Project}:${Actions[number]}`
> => {
  type Action = Actions[number];
  type Grant = `${Project}:${Action}`;
  const actions: readonly Action[] = [...config.permissions];
  const allowed = new Set<Action>(actions);
  const roleNames: Role[] = [];
  const roles = new Map<string, readonly Action[]>();
  for (const role in config.roles) {
    if (!Object.hasOwn(config.roles, role)) continue;
    roleNames.push(role);
    roles.set(
      role,
      (config.roles[role] ?? []).filter((action) => allowed.has(action)),
    );
  }
  const qualify = (action: Action): Grant => `${config.project}:${action}`;
  const permissionsForRoles = (
    verifiedRoles: Iterable<string>,
  ): ReadonlySet<Grant> => {
    const grants = new Set<Grant>();
    for (const role of verifiedRoles) {
      for (const action of roles.get(role) ?? []) grants.add(qualify(action));
    }
    return grants;
  };
  return withMerge({
    project: config.project,
    actions,
    roles: Object.fromEntries(roles),
    roleNames,
    qualify,
    permissionsForRoles,
    permission: (action: Action) => permission(qualify(action)),
  });
};
