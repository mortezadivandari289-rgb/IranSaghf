export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "*";
    const headers = {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "access-control-allow-headers": "content-type,authorization",
      vary: "Origin",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (url.pathname === "/v1/health" && request.method === "GET") {
      const migration = await env.DB
        .prepare("SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1")
        .first();
      return Response.json({
        ok: true,
        service: "iran-saghf-api",
        apiVersion: 1,
        schemaVersion: migration?.version || null,
      }, { headers });
    }

    return Response.json({
      ok: false,
      error: "not_implemented",
      message: "API endpoint is not available yet.",
    }, { status: 404, headers });
  },
};
