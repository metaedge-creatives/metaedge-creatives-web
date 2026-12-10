// Server-only CRM connection. The shared WEBSITE_ACCESS_KEY never leaves the server.
import { CRM_API_ORIGIN, CRM_SITE_KEY } from "./crm-lead";

export class CrmNotConfigured extends Error {}

function accessKey(): string {
  const key = process.env["WEBSITE_ACCESS_KEY"];
  if (!key) throw new CrmNotConfigured("WEBSITE_ACCESS_KEY is not set");
  return key;
}

const siteBase = () => `${CRM_API_ORIGIN}/api/public/site/${CRM_SITE_KEY}`;

export async function postLeadToCrm(payload: Record<string, unknown>) {
  const res = await fetch(`${siteBase()}/lead`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessKey()}` },
    body: JSON.stringify(payload),
  });
  const body = (await res.json().catch(() => ({}))) as {
    ok?: boolean; error?: string; lead_id?: string; duplicate?: boolean;
  };
  if (!res.ok || !body.ok) {
    console.error("CRM lead rejected", res.status, body.error ?? "");
    return { ok: false as const, status: res.status, error: body.error ?? "crm_error" };
  }
  return { ok: true as const, leadId: body.lead_id ?? "", duplicate: !!body.duplicate };
}

export type CrmLead = {
  submission_id: string; duplicate: boolean; kind: string; submitted_at: string;
  lead: { id: string; name: string | null; email: string | null; phone: string | null; company: string | null; message: string | null; status: string; source: string | null; created_at: string; updated_at: string };
};

export async function readLeadsFromCrm(query: { limit?: number; since?: string; id?: string }) {
  const qs = new URLSearchParams();
  if (query.limit) qs.set("limit", String(query.limit));
  if (query.since) qs.set("since", query.since);
  if (query.id) qs.set("id", query.id);
  const res = await fetch(`${siteBase()}/leads?${qs}`, { headers: { Authorization: `Bearer ${accessKey()}` } });
  const body = (await res.json().catch(() => ({}))) as { ok?: boolean; leads?: CrmLead[]; error?: string };
  if (!res.ok || !body.ok) {
    console.error("CRM leads read failed", res.status, body.error ?? "");
    return { leads: [] as CrmLead[], error: "We couldn't load leads from the CRM right now." };
  }
  return { leads: body.leads ?? [], error: "" };
}

const sha256 = async (s: string) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

/** Timing-safe check of an `Authorization: Bearer <key>` header against WEBSITE_ACCESS_KEY. */
export async function verifyCrmCaller(header: string | null): Promise<"ok" | "unauthorized" | "not_configured"> {
  const key = process.env["WEBSITE_ACCESS_KEY"];
  if (!key) return "not_configured";
  const given = /^Bearer\s+(.+)$/i.exec(header ?? "")?.[1]?.trim() ?? "";
  const [a, b] = await Promise.all([sha256(given), sha256(key)]);
  let diff = given ? 0 : 1;
  for (let i = 0; i < a.length; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0 ? "ok" : "unauthorized";
}
