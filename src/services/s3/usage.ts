import { Effect } from "effect";
import { S3Service } from "@/services/s3";

const program = Effect.gen(function* () {
  const s3 = yield* S3Service;

  yield* s3.write("uploads/hello.txt", "Hello world", {
    type: "text/plain",
  });

  const text = yield* s3.text("uploads/hello.txt");
  const url = yield* s3.presign("uploads/hello.txt", { expiresIn: 60 });

  return { text, url };
});

export const result = await Effect.runPromise(
  program.pipe(Effect.provide(S3Service.layer)),
);
