import { version } from "../packages/registry/package.json" with { type: "json" };

/** Package version. Import components and services from their subpaths. */
export const registryVersion = version;
