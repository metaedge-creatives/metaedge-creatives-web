/** Liveness only: never query the database or expose configuration to a probe. */
export function healthResponse(request: Request): Response | undefined {
  if (new URL(request.url).pathname !== "/healthz") return undefined;
  const headers = { "content-type": "application/json", "cache-control": "no-store" };
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { ...headers, allow: "GET, HEAD" } });
  }
  return new Response(request.method === "HEAD" ? null : JSON.stringify({ status: "ok" }), { headers });
}