// Where public website submissions are delivered. Workspace Hub takes resumes straight
// from the browser; CRM leads go through this site's server (it holds the access key).
import { submitLead } from "./crm.functions";
import { buildLeadPayload, type LeadInput, type LeadKind } from "./crm-lead";
export const WORKSPACE_HUB_URL = "https://workspace.metaedgecreatives.com";
export const CRM_URL = "https://crm.metaedgecreatives.com";
export { CRM_SITE_KEY, buildLeadPayload } from "./crm-lead";
export type { LeadInput, LeadKind } from "./crm-lead";

/** Sends a lead to the CRM through this website's server, which adds the private access key. */
export async function sendLead(input: LeadInput, kind: LeadKind = "contact"): Promise<void> {
  const page = typeof window !== "undefined" ? window.location.href : "";
  await submitLead({ data: buildLeadPayload(input, page, kind) });
}

export type JobApplicationInput = {
  firstName: string; lastName: string; email: string; phone: string; address: string;
  position: string; portfolioUrl?: string; resume?: File | null;
};

/** A typed link without a scheme ("myportfolio.com") is sent as https so the hub accepts it. */
export function normalizeUrl(url?: string): string {
  const u = (url ?? "").trim();
  if (!u) return "";
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

export function buildJobApplicationForm(input: JobApplicationInput): FormData {
  const fd = new FormData();
  fd.set("full_name", `${input.firstName} ${input.lastName}`.trim());
  fd.set("email", input.email.trim());
  fd.set("phone", input.phone.trim());
  fd.set("position", input.position.trim());
  fd.set("portfolio_url", normalizeUrl(input.portfolioUrl));
  fd.set("cover_letter", input.address.trim() ? `Address: ${input.address.trim()}` : "");
  fd.set("source", "website");
  fd.set("website", ""); // honeypot, always empty for real visitors
  if (input.resume) fd.set("resume", input.resume, input.resume.name);
  return fd;
}

export async function sendJobApplication(input: JobApplicationInput): Promise<void> {
  const res = await fetch(`${WORKSPACE_HUB_URL}/api/public/job-applications`, {
    method: "POST", body: buildJobApplicationForm(input),
  });
  const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok || !body.ok) throw new Error(body.error || "Could not send your application. Please try again.");
  // The applicant also lands in the CRM as a lead (resume stays in Workspace Hub only).
  await sendLead({
    name: `${input.firstName} ${input.lastName}`.trim(), email: input.email, phone: input.phone,
    message: `Job application: ${input.position}${input.portfolioUrl ? `\nPortfolio: ${normalizeUrl(input.portfolioUrl)}` : ""}`,
  }, "job_application").catch((e) => console.error("Applicant not sent to CRM", e));
}
