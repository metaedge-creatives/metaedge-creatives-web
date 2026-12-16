// Public submissions still reach the CRM and Workspace Hub, while applications and
// resumes are saved privately on this website first so they cannot be lost.
import { submitLead } from "./crm.functions";
import { submitJobApplication } from "./applications.functions";
import { buildLeadPayload, type LeadInput, type LeadKind } from "./crm-lead";
export const WORKSPACE_HUB_URL = "https://workspace.metaedgecreatives.com";
export const CRM_URL = "https://crm.metaedgecreatives.com";
export { CRM_SITE_KEY, buildLeadPayload } from "./crm-lead";
export type { LeadInput, LeadKind } from "./crm-lead";

export async function sendLead(input: LeadInput, kind: LeadKind = "contact"): Promise<void> {
  const page = typeof window !== "undefined" ? window.location.href : "";
  await submitLead({ data: buildLeadPayload(input, page, kind) });
}

export type JobApplicationInput = {
  firstName: string; lastName: string; email: string; phone: string; address: string;
  position: string; careerId?: string; portfolioUrl?: string; resume?: File | null;
};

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
  fd.set("website", "");
  if (input.resume) fd.set("resume", input.resume, input.resume.name);
  return fd;
}

export async function sendJobApplication(input: JobApplicationInput): Promise<void> {
  if (!input.resume) throw new Error("Please attach your resume");
  const data = buildJobApplicationForm(input);
  data.set("first_name", input.firstName.trim());
  data.set("last_name", input.lastName.trim());
  data.set("address", input.address.trim());
  if (input.careerId) data.set("career_id", input.careerId);
  await submitJobApplication({ data });
}
