import { defineConfig } from "@playwright/test";

const hosts = [
  { name: "node", port: 3025, command: "npm run start:node" },
  { name: "bun", port: 3026, command: "bun run start" },
];

export default defineConfig({
  testDir: "./e2e",
  testMatch: "production-smoke.ts",
  projects: [
    ...hosts.map(({ name, port }) => ({
      name,
      use: { baseURL: `http://127.0.0.1:${port}` },
    })),
    ...(process.env.TEST_REGISTRY_RUNTIME === "1"
      ? [
          {
            name: "registry-consumer",
            testMatch: "registry-runtime-smoke.ts",
            use: { baseURL: "http://127.0.0.1:3025" },
          },
        ]
      : []),
  ],
  webServer: hosts.map(({ command, port }) => ({
    command,
    url: `http://127.0.0.1:${port}/manifest.json`,
    env: {
      PORT: String(port),
      ASSET_PRELOAD_MAX_SIZE: "10000",
      OTEL_SDK_DISABLED: "true",
    },
    gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
  })),
});
