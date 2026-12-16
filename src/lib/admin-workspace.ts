export const websiteWorkspaceTabs = ["leads", "connection"] as const;
export type WebsiteWorkspaceTab = typeof websiteWorkspaceTabs[number];

export function isWebsiteWorkspaceTab(value: string | null): value is WebsiteWorkspaceTab {
  return websiteWorkspaceTabs.includes(value as WebsiteWorkspaceTab);
}

export function isWebsiteWorkspaceSection(section: string | null): boolean {
  return section === "workspace" || section === "submissions" || isWebsiteWorkspaceTab(section);
}

export function isJobApplicantsLink(section: string | null, tab: string | null = null): boolean {
  const applicantSections = ["job-applicants", "applicants", "resumes"];
  return applicantSections.includes(section ?? "") || (section === "workspace" && applicantSections.includes(tab ?? ""));
}

export function resolveWebsiteWorkspaceTab(section: string | null, tab: string | null): WebsiteWorkspaceTab {
  if (isWebsiteWorkspaceTab(tab)) return tab;
  return section === "connection" ? "connection" : "leads";
}

export type JobApplicationTypeFilter = "all" | "job" | "general";
export type ResumeFileFilter = "all" | "pdf" | "word";

export function filterJobApplications<T extends {
  career_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  position: string;
  resume_name: string;
  resume_type: string;
  status: string;
}>(rows: T[], options: {
  applicationType?: JobApplicationTypeFilter;
  resumeType?: ResumeFileFilter;
  status?: string;
  query?: string;
} = {}): T[] {
  const query = options.query?.trim().toLowerCase() ?? "";
  return rows.filter((row) => {
    if (options.applicationType === "job" && !row.career_id) return false;
    if (options.applicationType === "general" && row.career_id) return false;
    const isPdf = row.resume_type === "application/pdf";
    if (options.resumeType === "pdf" && !isPdf) return false;
    if (options.resumeType === "word" && isPdf) return false;
    if (options.status && row.status !== options.status) return false;
    if (!query) return true;
    return `${row.first_name} ${row.last_name} ${row.email} ${row.position} ${row.resume_name}`.toLowerCase().includes(query);
  });
}

export type LeadFilter = "all" | "contact" | "newsletter" | "chat";
export type DeliveryFilter = "all" | "delivered" | "website";

export function filterWebsiteLeads<T extends {
  kind: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  message: string | null;
  delivered_to_crm: boolean;
}>(rows: T[], options: { kind?: LeadFilter; delivery?: DeliveryFilter; query?: string } = {}): T[] {
  const query = options.query?.trim().toLowerCase() ?? "";
  return rows.filter((row) => {
    if (row.kind === "job_application") return false;
    if (options.kind && options.kind !== "all" && row.kind !== options.kind) return false;
    if (options.delivery === "delivered" && !row.delivered_to_crm) return false;
    if (options.delivery === "website" && row.delivered_to_crm) return false;
    if (!query) return true;
    return [row.name, row.email, row.phone, row.company, row.message, row.kind]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}

export type CsvValue = string | number | boolean | null | undefined;

function csvCell(value: CsvValue): string {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(headers: string[], rows: CsvValue[][]): string {
  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, headers: string[], rows: CsvValue[][]): void {
  const blob = new Blob([`\uFEFF${toCsv(headers, rows)}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
