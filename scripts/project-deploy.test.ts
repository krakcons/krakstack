import { describe, expect, it } from "@effect/vitest";
import { Schema } from "effect";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const Workflow = Schema.Struct({
  jobs: Schema.Struct({
    release: Schema.Struct({
      steps: Schema.Array(Schema.Struct({ run: Schema.String })),
    }),
  }),
}).annotate({ identifier: "ProjectDeployTestWorkflow" });

const releaseScript = () =>
  Schema.decodeUnknownSync(Workflow)(
    Bun.YAML.parse(
      readFileSync(".github/workflows/project-deploy.yml", "utf8"),
    ),
  )
    .jobs.release.steps.map((step) => step.run)
    .join("\n");

const exercise = (status: "success" | "failed") => {
  const directory = mkdtempSync(join(tmpdir(), "project-deploy-test-"));
  try {
    writeFileSync(
      join(directory, "curl"),
      `#!/bin/sh
case "$*" in
  *"-X POST"*) printf '%s' '{"action":{"id":"release-123","status":"queued"}}' ;;
  *) printf '%s' '[{"id":"release-123","status":"${status}","error":"Asset publication failed"}]' ;;
esac
`,
      { mode: 0o755 },
    );
    writeFileSync(join(directory, "sleep"), "#!/bin/sh\nexit 0\n", {
      mode: 0o755,
    });
    return spawnSync("bash", ["-euo", "pipefail", "-c", releaseScript()], {
      encoding: "utf8",
      timeout: 5000,
      env: {
        ...process.env,
        PATH: `${directory}:${process.env.PATH}`,
        KRAK_ADMIN_URL: "https://admin.example.com",
        KRAK_PROJECT_SLUG: "test-project",
        KRAK_GROUP: "app",
        KRAK_TASK: "site",
        KRAK_RELEASE_TOKEN: "test-token",
        IMAGE_NAME: "example/site",
        IMAGE_SUFFIX: "",
        RELEASE_SHA: "abcdef0",
      },
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
};

describe("deployment workflow release verification", () => {
  it("fails when a queued release later fails", () => {
    const result = exercise("failed");
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}${result.stderr}`).toContain(
      "Asset publication failed",
    );
  });
  it("succeeds only after the release reports success", () => {
    const result = exercise("success");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Release release-123 succeeded");
  });
});
