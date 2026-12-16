import { describe, expect, it } from "vitest";
import { applicationInScope, filterWebsiteLeads, toCsv } from "@/lib/admin-workspace";

describe("dedicated applicant workspaces", () => {
  it("separates job-linked and general applications without duplicating resume records", () => {
    const job = { career_id: "7d3c7d51-1f75-4e64-a64f-1ae6b27f0b31", resume_path: "applications/job.pdf" };
    const general = { career_id: null, resume_path: "applications/general.pdf" };
    expect(applicationInScope(job, "job")).toBe(true);
    expect(applicationInScope(job, "general")).toBe(false);
    expect(applicationInScope(general, "job")).toBe(false);
    expect(applicationInScope(general, "general")).toBe(true);
    expect(applicationInScope(job, "resumes")).toBe(true);
    expect(applicationInScope(general, "resumes")).toBe(true);
  });
});

describe("website lead filtering", () => {
  const rows = [
    { kind: "contact", name: "Ada Lovelace", email: "ada@example.com", phone: null, company: "Analytical Engines", message: "Website project", delivered_to_crm: true },
    { kind: "newsletter", name: null, email: "news@example.com", phone: null, company: null, message: null, delivered_to_crm: false },
    { kind: "job_application", name: "Grace Hopper", email: "grace@example.com", phone: null, company: null, message: "Engineer", delivered_to_crm: true },
  ];

  it("keeps job applications out of Website Leads", () => {
    expect(filterWebsiteLeads(rows).map((row) => row.kind)).toEqual(["contact", "newsletter"]);
  });

  it("combines type, CRM delivery and search filters", () => {
    expect(filterWebsiteLeads(rows, { kind: "contact", delivery: "delivered", query: "analytical" })).toHaveLength(1);
    expect(filterWebsiteLeads(rows, { delivery: "website" }).map((row) => row.email)).toEqual(["news@example.com"]);
  });
});

describe("CSV exports", () => {
  it("escapes spreadsheet content and prevents formula execution", () => {
    const csv = toCsv(["Name", "Message"], [["Ada, \"A\"", "line one\nline two"], ["+15551234567", "=unsafe"]]);
    expect(csv).toContain('"Ada, ""A"""');
    expect(csv).toContain('"line one\nline two"');
    expect(csv).toContain("'+15551234567,'=unsafe");
  });
});
