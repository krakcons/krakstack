import { Effect, FileSystem, Stream } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

export const runBuildCommand = Effect.fnUntraced(function* (
  [command, ...args]: readonly [string, ...string[]],
  cwd: string,
  input?: string,
) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const child = yield* spawner.spawn(
    ChildProcess.make(command, args, {
      cwd,
      stdin:
        input === undefined ? "ignore" : Stream.encodeText(Stream.make(input)),
      stdout: input === undefined ? "inherit" : "pipe",
      stderr: "inherit",
    }),
  );
  const [output, code] = yield* Effect.all(
    [
      input === undefined
        ? Effect.succeed("")
        : Stream.decodeText(child.stdout).pipe(
            Stream.runFold(
              () => "",
              (a, b) => a + b,
            ),
          ),
      child.exitCode,
    ],
    { concurrency: 2 },
  );
  if (code !== 0)
    return yield* Effect.fail(
      new Error(`${command} ${args.join(" ")} exited with ${code}`),
    );
  return output;
}, Effect.scoped);

export const isFile = (fs: FileSystem.FileSystem, path: string) =>
  fs.stat(path).pipe(
    Effect.map(({ type }) => type === "File"),
    Effect.catchIf(
      (error) => error.reason._tag === "NotFound",
      () => Effect.succeed(false),
    ),
  );
