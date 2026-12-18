import { paraglideMiddleware } from "./paraglide/server.js";
import handler from "@tanstack/react-start/server-entry";
import { NodeFileSystem } from "@effect/platform-node";
import { FileSystem, Layer, Path } from "effect";
import {
  ensureViteSiteRuntime,
  installSiteRuntime,
} from "./lib/site-runtime.server";

const fetchRequest = (req: Request): Promise<Response> =>
  paraglideMiddleware(req, () => handler.fetch(req));

const makeHandler = (
  platform: Layer.Layer<FileSystem.FileSystem | Path.Path>,
) => {
  const disposeDocs = installSiteRuntime(platform);
  return {
    fetch: fetchRequest,
    async dispose() {
      const { dispose } = await import("./lib/api-handler");
      try {
        await dispose();
      } finally {
        await disposeDocs();
      }
    },
  };
};

// The production host passes its filesystem and path services into the SSR bundle.
export const makeServer = ({
  fileSystem,
  path,
}: {
  fileSystem: FileSystem.FileSystem;
  path: Path.Path;
}) =>
  makeHandler(
    Layer.merge(
      Layer.succeed(FileSystem.FileSystem, fileSystem),
      Layer.succeed(Path.Path, path),
    ),
  );

// Vite's dev and prerender hosts call the default entry directly.
const vitePlatform = Layer.merge(NodeFileSystem.layer, Path.layer);
export default {
  fetch(req: Request): Promise<Response> {
    ensureViteSiteRuntime(vitePlatform);
    return fetchRequest(req);
  },
};
