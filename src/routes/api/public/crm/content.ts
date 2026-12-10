import { createFileRoute } from "@tanstack/react-router";
import { crmEventSchema } from "@/lib/crm-content";

const fail = (error: string, status: number, extra: Record<string, unknown> = {}) =>
  Response.json({ ok: false, error, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

async function guard(request: Request) {
  const { verifyCrmCaller } = await import("@/lib/crm.server");
  const v = await verifyCrmCaller(request.headers.get("authorization"));
  if (v === "not_configured") return fail("access_key_not_configured", 503);
  if (v === "unauthorized") return fail("unauthorized", 401);
  return null;
}

export const Route = createFileRoute("/api/public/crm/content")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = await guard(request);
        if (denied) return denied;
        try {
          const { readAllContent } = await import("@/lib/crm-content.server");
          return Response.json({ ok: true, collections: await readAllContent() }, { headers: { "Cache-Control": "no-store" } });
        } catch (e) {
          console.error("CRM content read failed", e);
          return fail("read_failed", 500);
        }
      },
      POST: async ({ request }) => {
        const denied = await guard(request);
        if (denied) return denied;
        const raw = await request.text();
        if (raw.length > 1_000_000) return fail("bad_body", 413);
        let json: unknown;
        try { json = JSON.parse(raw); } catch { return fail("bad_body", 400); }
        const parsed = crmEventSchema.safeParse(json);
        if (!parsed.success)
          return fail("bad_body", 400, { issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
        const { applyCrmEvent } = await import("@/lib/crm-content.server");
        const r = await applyCrmEvent(parsed.data);
        return Response.json(r.body, { status: r.status, headers: { "Cache-Control": "no-store" } });
      },
    },
  },
});
