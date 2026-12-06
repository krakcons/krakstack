import { createFileRoute } from "@tanstack/react-router";

const apiHandler = async (request: Request) => {
  const { pathname } = new URL(request.url);
  if (
    request.method === "GET" &&
    (pathname === "/api/assets/docs" || pathname === "/api/assets/openapi.json")
  ) {
    const { handler } = await import("@/lib/assets-reference.server");
    return handler(request);
  }
  const { handler } = await import("@/lib/api-handler");

  return handler(request);
};

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: ({ request }) => apiHandler(request),
      POST: ({ request }) => apiHandler(request),
    },
  },
});
