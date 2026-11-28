export const defaultTelemetryPaths = {
  logs: "/api/diagnostics/events",
  traces: "/api/diagnostics/spans",
  metrics: "/api/diagnostics/measurements",
} as const;
