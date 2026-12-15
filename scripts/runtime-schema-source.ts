import type { Codegen } from "effect";

export const runtimeSchemaSource = (module: Codegen.Module) => {
  const { imports, declarations } = module.finalize();
  const fragments = declarations.flatMap(
    (declaration) => declaration.fragments,
  );
  // Effect emits explicit Codec<T> annotations for recursive schemas. Keep
  // their type aliases private, including aliases referenced by those types.
  const hasSuspension = fragments.some((fragment) =>
    fragment.includes(".suspend(():"),
  );
  return [
    ...imports,
    ...fragments.flatMap((fragment) =>
      fragment.startsWith("export type ")
        ? hasSuspension
          ? [fragment.slice("export ".length)]
          : []
        : [fragment],
    ),
  ].join("\n\n");
};
