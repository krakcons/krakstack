/**
 * Shared TanStack Start production server
 *
 * A high-performance production server for TanStack Start applications that
 * implements intelligent static asset loading with configurable memory management.
 *
 * Features:
 * - Hybrid loading strategy (preload small files, serve large files on-demand)
 * - Configurable file filtering with include/exclude patterns
 * - Memory-efficient response generation
 * - Production-ready caching headers
 *
 * Environment Variables:
 *
 * PORT (number)
 *   - Server port number
 *   - Default: 3000
 *
 * ASSET_PRELOAD_MAX_SIZE (number)
 *   - Maximum file size in bytes to preload into memory
 *   - Files larger than this will be served on-demand from disk
 *   - Default: 5242880 (5MB)
 *   - Example: ASSET_PRELOAD_MAX_SIZE=5242880 (5MB)
 *
 * ASSET_PRELOAD_INCLUDE_PATTERNS (string)
 *   - Comma-separated list of glob patterns for files to include
 *   - If specified, only matching files are eligible for preloading
 *   - Patterns are matched against filenames only, not full paths
 *   - Example: ASSET_PRELOAD_INCLUDE_PATTERNS="*.js,*.css,*.woff2"
 *
 * ASSET_PRELOAD_EXCLUDE_PATTERNS (string)
 *   - Comma-separated list of glob patterns for files to exclude
 *   - Applied after include patterns
 *   - Patterns are matched against filenames only, not full paths
 *   - Example: ASSET_PRELOAD_EXCLUDE_PATTERNS="*.map,*.txt"
 *
 * ASSET_PRELOAD_VERBOSE_LOGGING (boolean)
 *   - Enable detailed logging of loaded and skipped files
 *   - Default: false
 *   - Set to "true" to enable verbose output
 *
 * ASSET_PRELOAD_ENABLE_ETAG (boolean)
 *   - Enable ETag generation for preloaded assets
 *   - Default: true
 *   - Set to "false" to disable ETag support
 *
 * ASSET_PRELOAD_ENABLE_GZIP (boolean)
 *   - Enable Gzip compression for eligible assets
 *   - Default: true
 *   - Set to "false" to disable Gzip compression
 *
 * ASSET_PRELOAD_GZIP_MIN_SIZE (number)
 *   - Minimum file size in bytes required for Gzip compression
 *   - Files smaller than this will not be compressed
 *   - Default: 1024 (1KB)
 *
 * ASSET_PRELOAD_GZIP_MIME_TYPES (string)
 *   - Comma-separated list of MIME types eligible for Gzip compression
 *   - Supports partial matching for types ending with "/"
 *   - Default: text/,application/javascript,application/json,application/xml,image/svg+xml
 *
 * Entry points: server.ts (Bun), server.node.ts (Node).
 */

import {
  Config,
  Effect,
  FileSystem,
  Option,
  Path,
  Result,
  type Scope,
  Stream,
} from "effect";
import { HttpEffect, type HttpServer, Mime } from "effect/http";
import { NetAddress } from "effect/net";
import { Hex } from "effect/encoding";

// Configuration
const CLIENT_DIRECTORY = "./dist/client";
const SERVER_ENTRY_POINT = new URL("./dist/server/server.js", import.meta.url);

type SiteServer = {
  fetch: (request: Request) => Promise<Response>;
  dispose: () => Promise<void>;
};
type SiteModule = {
  makeServer: (services: {
    fileSystem: FileSystem.FileSystem;
    path: Path.Path;
  }) => SiteServer;
};

// Logging utilities for professional output
const log = {
  info: (message: string) => {
    console.log(`[INFO] ${message}`);
  },
  success: (message: string) => {
    console.log(`[SUCCESS] ${message}`);
  },
  warning: (message: string) => {
    console.log(`[WARNING] ${message}`);
  },
  error: (message: string) => {
    console.log(`[ERROR] ${message}`);
  },
  header: (message: string) => {
    console.log(`\n${message}\n`);
  },
};

const serverConfig = Config.all({
  port: Config.Int("PORT").pipe(Config.withDefault(3000)),
  maxPreloadBytes: Config.Int("ASSET_PRELOAD_MAX_SIZE").pipe(
    Config.withDefault(5 * 1024 * 1024),
  ),
  include: Config.String("ASSET_PRELOAD_INCLUDE_PATTERNS").pipe(
    Config.withDefault(""),
  ),
  exclude: Config.String("ASSET_PRELOAD_EXCLUDE_PATTERNS").pipe(
    Config.withDefault(""),
  ),
  verbose: Config.Boolean("ASSET_PRELOAD_VERBOSE_LOGGING").pipe(
    Config.withDefault(false),
  ),
  etag: Config.Boolean("ASSET_PRELOAD_ENABLE_ETAG").pipe(
    Config.withDefault(true),
  ),
  gzip: Config.Boolean("ASSET_PRELOAD_ENABLE_GZIP").pipe(
    Config.withDefault(true),
  ),
  gzipMinBytes: Config.Int("ASSET_PRELOAD_GZIP_MIN_SIZE").pipe(
    Config.withDefault(1024),
  ),
  gzipTypes: Config.String("ASSET_PRELOAD_GZIP_MIME_TYPES").pipe(
    Config.withDefault(
      "text/,application/javascript,application/json,application/xml,image/svg+xml",
    ),
  ),
});

const commaSeparated = (value: string) =>
  value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

/**
 * Convert a simple glob pattern to a regular expression
 * Supports * wildcard for matching any characters
 */
function convertGlobToRegExp(globPattern: string): RegExp {
  // Escape regex special chars except *, then replace * with .*
  const escapedPattern = globPattern
    .replace(/[-/\\^$+?.()|[\]{}]/g, "\\$&")
    .replace(/\*/g, ".*");
  return new RegExp(`^${escapedPattern}$`, "i");
}

/**
 * Compute ETag for a given data buffer
 */
async function computeEtag(data: Uint8Array): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new Uint8Array(data));
  return `W/"${Hex.encode(new Uint8Array(hash))}-${data.byteLength}"`;
}

/**
 * Metadata for preloaded static assets
 */
interface AssetMetadata {
  route: string;
  size: number;
  type: string;
}

/**
 * In-memory asset with ETag and Gzip support
 */
interface InMemoryAsset {
  raw: Uint8Array;
  gz?: Uint8Array;
  etag?: string;
  type: string;
  immutable: boolean;
  size: number;
}

/**
 * Result of static asset preloading process
 */
interface PreloadResult {
  routes: Record<string, (req: Request) => Response | Promise<Response>>;
  loaded: AssetMetadata[];
  skipped: AssetMetadata[];
}

/**
 * Check if a file is eligible for preloading based on configured patterns
 */
function isFileEligibleForPreloading(
  relativePath: string,
  include: readonly RegExp[],
  exclude: readonly RegExp[],
): boolean {
  const fileName = relativePath.split(/[/\\]/).pop() ?? relativePath;

  // If include patterns are specified, file must match at least one
  if (include.length > 0) {
    if (!include.some((pattern) => pattern.test(fileName))) {
      return false;
    }
  }

  // If exclude patterns are specified, file must not match any
  if (exclude.some((pattern) => pattern.test(fileName))) {
    return false;
  }

  return true;
}

/**
 * Check if a MIME type is compressible
 */
function isMimeTypeCompressible(
  mimeType: string,
  types: readonly string[],
): boolean {
  return types.some((type) =>
    type.endsWith("/") ? mimeType.startsWith(type) : mimeType === type,
  );
}

/**
 * Conditionally compress data based on size and MIME type
 */
async function compressDataIfAppropriate(
  data: Uint8Array,
  mimeType: string,
  enabled: boolean,
  minBytes: number,
  types: readonly string[],
): Promise<Uint8Array | undefined> {
  if (
    !enabled ||
    data.byteLength < minBytes ||
    !isMimeTypeCompressible(mimeType, types)
  )
    return undefined;
  try {
    const body = new Blob([new Uint8Array(data)]).stream();
    const compressed = body.pipeThrough(new CompressionStream("gzip"));
    return new Uint8Array(await new Response(compressed).arrayBuffer());
  } catch {
    return undefined;
  }
}

/**
 * Create response handler function with ETag and Gzip support
 */
function createResponseHandler(
  asset: InMemoryAsset,
): (req: Request) => Response {
  return (req: Request) => {
    const headers = new Headers({
      "Content-Type": asset.type,
      "Cache-Control": asset.immutable
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });

    if (asset.etag) {
      const ifNone = req.headers.get("if-none-match");
      if (ifNone && ifNone === asset.etag) {
        return new Response(null, {
          status: 304,
          headers: { ETag: asset.etag },
        });
      }
      headers.set("ETag", asset.etag);
    }

    if (asset.gz && req.headers.get("accept-encoding")?.includes("gzip")) {
      headers.set("Content-Encoding", "gzip");
      headers.set("Content-Length", String(asset.gz.byteLength));
      const gzCopy = new Uint8Array(asset.gz);
      return new Response(req.method === "HEAD" ? null : gzCopy, {
        status: 200,
        headers,
      });
    }

    headers.set("Content-Length", String(asset.raw.byteLength));
    const rawCopy = new Uint8Array(asset.raw);
    return new Response(req.method === "HEAD" ? null : rawCopy, {
      status: 200,
      headers,
    });
  };
}

/**
 * Initialize static routes with intelligent preloading strategy
 * Small files are loaded into memory, large files are served on-demand
 */
const initializeStaticRoutes = Effect.fnUntraced(function* (
  clientDirectory: string,
  config: Config.Success<typeof serverConfig>,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const MAX_PRELOAD_BYTES = config.maxPreloadBytes;
  const VERBOSE = config.verbose;
  const rawInclude = commaSeparated(config.include);
  const include = rawInclude.map(convertGlobToRegExp);
  const exclude = commaSeparated(config.exclude).map(convertGlobToRegExp);
  const gzipTypes = commaSeparated(config.gzipTypes);
  const routes: Record<string, (req: Request) => Response | Promise<Response>> =
    {};
  const loaded: AssetMetadata[] = [];
  const skipped: AssetMetadata[] = [];

  log.info(`Loading static assets from ${clientDirectory}...`);
  if (VERBOSE) {
    console.log(
      `Max preload size: ${(MAX_PRELOAD_BYTES / 1024 / 1024).toFixed(2)} MB`,
    );
    if (include.length > 0) {
      console.log(`Include patterns: ${config.include}`);
    }
    if (exclude.length > 0) {
      console.log(`Exclude patterns: ${config.exclude}`);
    }
  }

  let totalPreloadedBytes = 0;

  const scan = yield* Effect.result(
    fs.readDirectory(clientDirectory, { recursive: true }),
  );
  if (Result.isFailure(scan)) {
    log.error(
      `Failed to load static files from ${clientDirectory}: ${String(scan.failure)}`,
    );
  } else {
    for (const relativePath of scan.success) {
      const filepath = path.join(clientDirectory, relativePath);
      const route = `/${relativePath.split(path.sep).map(encodeURIComponent).join("/")}`;

      const loadedFile = yield* Effect.result(
        Effect.gen(function* () {
          const file = yield* fs.stat(filepath);

          // Skip if file doesn't exist or is empty
          if (file.type !== "File" || file.size === 0n) return;

          const size = Number(file.size);
          const mime = Option.getOrElse(
            Mime.getType(filepath),
            () => "application/octet-stream",
          );
          const metadata: AssetMetadata = {
            route,
            size,
            type: mime.startsWith("text/") ? `${mime}; charset=utf-8` : mime,
          };

          // Determine if file should be preloaded
          const matchesPattern = isFileEligibleForPreloading(
            relativePath,
            include,
            exclude,
          );
          const withinSizeLimit = size <= MAX_PRELOAD_BYTES;

          if (matchesPattern && withinSizeLimit) {
            // Preload small files into memory with ETag and Gzip support
            const bytes = yield* fs.readFile(filepath);
            const gz = yield* Effect.promise(() =>
              compressDataIfAppropriate(
                bytes,
                mime,
                config.gzip,
                config.gzipMinBytes,
                gzipTypes,
              ),
            );
            const etag = config.etag
              ? yield* Effect.promise(() => computeEtag(bytes))
              : undefined;
            const asset: InMemoryAsset = {
              raw: bytes,
              type: metadata.type,
              immutable: !metadata.type.startsWith("text/html"),
              size: bytes.byteLength,
            };

            if (gz) asset.gz = gz;
            if (etag) asset.etag = etag;
            routes[route] = createResponseHandler(asset);

            loaded.push({ ...metadata, size: bytes.byteLength });
            totalPreloadedBytes += bytes.byteLength;
          } else {
            // Serve large or filtered files on-demand
            routes[route] = (request) => {
              return new Response(
                request.method === "HEAD"
                  ? null
                  : Stream.toReadableStream(fs.stream(filepath)),
                {
                  headers: {
                    "Content-Type": metadata.type,
                    "Cache-Control": metadata.type.startsWith("text/html")
                      ? "no-cache"
                      : "public, max-age=3600",
                  },
                },
              );
            };

            skipped.push(metadata);
          }
          // TanStack Start emits prerendered pages as <path>/index.html.
          // Serve them at their canonical URLs, not only the filename URL.
          if (route.endsWith("/index.html")) {
            const pagePath = route.slice(0, -"index.html".length);
            routes[pagePath] = routes[route]!;
            if (pagePath !== "/")
              routes[pagePath.slice(0, -1)] = routes[route]!;
          }
        }),
      );
      if (
        Result.isFailure(loadedFile) &&
        loadedFile.failure.reason._tag !== "NotFound"
      ) {
        log.error(`Failed to load ${filepath}: ${loadedFile.failure.message}`);
      }
    }

    // Show detailed file overview only when verbose mode is enabled
    if (VERBOSE && (loaded.length > 0 || skipped.length > 0)) {
      const allFiles = [...loaded, ...skipped].sort((a, b) =>
        a.route.localeCompare(b.route),
      );

      // Calculate max path length for alignment
      const maxPathLength = Math.min(
        Math.max(...allFiles.map((f) => f.route.length)),
        60,
      );

      // Format file size with KB and actual gzip size
      const formatFileSize = (bytes: number, gzBytes?: number) => {
        const kb = bytes / 1024;
        const sizeStr = kb < 100 ? kb.toFixed(2) : kb.toFixed(1);

        if (gzBytes !== undefined) {
          const gzKb = gzBytes / 1024;
          const gzStr = gzKb < 100 ? gzKb.toFixed(2) : gzKb.toFixed(1);
          return {
            size: sizeStr,
            gzip: gzStr,
          };
        }

        // Rough gzip estimation (typically 30-70% compression) if no actual gzip data
        const gzipKb = kb * 0.35;
        return {
          size: sizeStr,
          gzip: gzipKb < 100 ? gzipKb.toFixed(2) : gzipKb.toFixed(1),
        };
      };

      if (loaded.length > 0) {
        console.log("\n📁 Preloaded into memory:");
        console.log(
          "Path                                          │    Size │ Gzip Size",
        );
        loaded
          .sort((a, b) => a.route.localeCompare(b.route))
          .forEach((file) => {
            const { size, gzip } = formatFileSize(file.size);
            const paddedPath = file.route.padEnd(maxPathLength);
            const sizeStr = `${size.padStart(7)} kB`;
            const gzipStr = `${gzip.padStart(7)} kB`;
            console.log(`${paddedPath} │ ${sizeStr} │  ${gzipStr}`);
          });
      }

      if (skipped.length > 0) {
        console.log("\n💾 Served on-demand:");
        console.log(
          "Path                                          │    Size │ Gzip Size",
        );
        skipped
          .sort((a, b) => a.route.localeCompare(b.route))
          .forEach((file) => {
            const { size, gzip } = formatFileSize(file.size);
            const paddedPath = file.route.padEnd(maxPathLength);
            const sizeStr = `${size.padStart(7)} kB`;
            const gzipStr = `${gzip.padStart(7)} kB`;
            console.log(`${paddedPath} │ ${sizeStr} │  ${gzipStr}`);
          });
      }
    }

    // Show detailed verbose info if enabled
    if (VERBOSE) {
      if (loaded.length > 0 || skipped.length > 0) {
        const allFiles = [...loaded, ...skipped].sort((a, b) =>
          a.route.localeCompare(b.route),
        );
        console.log("\n📊 Detailed file information:");
        console.log(
          "Status       │ Path                            │ MIME Type                    │ Reason",
        );
        allFiles.forEach((file) => {
          const isPreloaded = loaded.includes(file);
          const status = isPreloaded ? "MEMORY" : "ON-DEMAND";
          const reason =
            !isPreloaded && file.size > MAX_PRELOAD_BYTES
              ? "too large"
              : !isPreloaded
                ? "filtered"
                : "preloaded";
          const route =
            file.route.length > 30
              ? file.route.substring(0, 27) + "..."
              : file.route;
          console.log(
            `${status.padEnd(12)} │ ${route.padEnd(30)} │ ${file.type.padEnd(28)} │ ${reason.padEnd(10)}`,
          );
        });
      } else {
        console.log("\n📊 No files found to display");
      }
    }

    // Log summary after the file list
    console.log(); // Empty line for separation
    if (loaded.length > 0) {
      log.success(
        `Preloaded ${String(loaded.length)} files (${(totalPreloadedBytes / 1024 / 1024).toFixed(2)} MB) into memory`,
      );
    } else {
      log.info("No files preloaded into memory");
    }

    if (skipped.length > 0) {
      const tooLarge = skipped.filter((f) => f.size > MAX_PRELOAD_BYTES).length;
      const filtered = skipped.length - tooLarge;
      log.info(
        `${String(skipped.length)} files will be served on-demand (${String(tooLarge)} too large, ${String(filtered)} filtered)`,
      );
    }
  }

  return { routes, loaded, skipped } satisfies PreloadResult;
});

/**
 * Initialize the server
 */
export const serveSite = <E, R>(
  listen: (
    port: number,
  ) => Effect.Effect<HttpServer.HttpServer["Service"], E, R | Scope.Scope>,
) =>
  Effect.scoped(
    Effect.gen(function* () {
      const config = yield* serverConfig;
      log.header("Starting Production Server");

      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const site = yield* Effect.acquireRelease(
        Effect.tryPromise({
          try: async () => {
            const { makeServer }: SiteModule = await import(
              SERVER_ENTRY_POINT.href
            );
            return makeServer({ fileSystem, path });
          },
          catch: (cause) =>
            new Error("Failed to load server handler", { cause }),
        }),
        (site) => Effect.promise(site.dispose),
      );
      const { routes } = yield* initializeStaticRoutes(
        CLIENT_DIRECTORY,
        config,
      );

      const fetch = async (request: Request) => {
        try {
          if (request.method === "GET" || request.method === "HEAD") {
            const asset = routes[new URL(request.url).pathname];
            if (asset) return await asset(request);
          }
          return await site.fetch(request);
        } catch (error) {
          log.error(
            `Uncaught server error: ${error instanceof Error ? error.message : String(error)}`,
          );
          return new Response("Internal Server Error", { status: 500 });
        }
      };

      const server = yield* listen(config.port);
      yield* server.serve(
        HttpEffect.fromWebHandler(fetch).pipe(Effect.interruptible),
      );
      log.success(
        `Server listening on ${NetAddress.formatUrlUnsafe(server.address, "http")}`,
      );
      return yield* Effect.never;
    }),
  );
