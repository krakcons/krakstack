export const formatPlatformDependencies = (
  platforms: readonly {
    name: string;
    dependencies?: readonly string[] | undefined;
  }[],
  format: (dependency: string) => string,
) => {
  const byDependency = new Map<string, string[]>();
  for (const { name, dependencies } of platforms) {
    for (const dependency of new Set(dependencies)) {
      const names = byDependency.get(dependency) ?? [];
      names.push(name);
      byDependency.set(dependency, names);
    }
  }
  return Array.from(byDependency, ([dependency, names]) =>
    names.length === platforms.length
      ? format(dependency)
      : `${format(dependency)} — ${names.join(", ")}`,
  );
};
