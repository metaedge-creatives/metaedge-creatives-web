import { z } from "zod";

/** The CRM's published address for its API. */
export const CRM_API_ORIGIN = "https://metaedge-crm123.lovable.app";
/** Public key of this website's connection in the CRM. It only identifies the site; the private access key stays on the server. */
export const CRM_SITE_KEY = "ffa11f41e1439c4cc0acf13f6c684f10";

export const leadKinds = ["contact", "newsletter", "chat", "job_application", "other"] as const;
export type LeadKind = (typeof leadKinds)[number];

const opt = (max: number) => z.string().trim().max(max).optional();
export const leadSchema = z.object({
  kind: z.enum(leadKinds),
  name: opt(200),
  email: z.string().trim().email().max(255).optional(),
  phone: opt(40),
  company: opt(200),
  message: opt(5000),
  page: opt(1000),
  consent: z.boolean().optional(),
  _hp: z.string().max(200).optional(),
});
export type LeadPayload = z.infer<typeof leadSchema>;

export type LeadInput = { name?: string; email?: string; phone?: string; company?: string; message?: string; consent?: boolean };

/** Trims every field and leaves out empty ones, so the CRM never sees an empty email. */
export function buildLeadPayload(input: LeadInput, page: string, kind: LeadKind = "contact"): LeadPayload {
  const out: LeadPayload = { kind, _hp: "" };
  for (const k of ["name", "email", "phone", "company", "message"] as const) {
    const v = (input[k] ?? "").trim();
    if (v) out[k] = v;
  }
  if (page) out.page = page.slice(0, 1000);
  if (input.consent !== undefined) out.consent = input.consent;
  return out;
}
