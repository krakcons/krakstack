import { paraglideMiddleware } from "./paraglide/server.js";
import handler from "@tanstack/react-start/server-entry";
import { NodeFileSystem } from "@effect/platform-node";
import { FileSystem, Layer, Path } from "effect";
import { installSiteRuntime } from "./lib/site-runtime.server";

const makeHandler = (
  platform: Layer.Layer<FileSystem.FileSystem | Path.Path>,
) => {
  const disposeDocs = installSiteRuntime(platform);
  return {
    fetch(req: Request): Promise<Response> {
      return paraglideMiddleware(req, () => handler.fetch(req));
    },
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
let viteHandler: ReturnType<typeof makeHandler> | undefined;
export default {
  fetch(req: Request): Promise<Response> {
    viteHandler ??= makeHandler(Layer.merge(NodeFileSystem.layer, Path.layer));
    return viteHandler.fetch(req);
  },
};
