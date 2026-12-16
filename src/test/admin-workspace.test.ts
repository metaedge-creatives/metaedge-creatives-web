import { describe, expect, it } from "vitest";
import { filterJobApplications, filterWebsiteLeads, isJobApplicantsLink, isWebsiteWorkspaceSection, resolveWebsiteWorkspaceTab, toCsv } from "@/lib/admin-workspace";

describe("website workspace and Job Applicants navigation", () => {
  it("keeps only Website Leads and Website Connection in Website Workspace", () => {
    expect(isWebsiteWorkspaceSection("workspace")).toBe(true);
    expect(resolveWebsiteWorkspaceTab("submissions", null)).toBe("leads");
    expect(resolveWebsiteWorkspaceTab("connection", null)).toBe("connection");
    expect(resolveWebsiteWorkspaceTab("workspace", "connection")).toBe("connection");
    expect(resolveWebsiteWorkspaceTab("workspace", "unknown")).toBe("leads");
  });

  it("opens Job Applicants separately and redirects every old applicant or resume link", () => {
    expect(isJobApplicantsLink("job-applicants")).toBe(true);
    expect(isJobApplicantsLink("applicants")).toBe(true);
    expect(isJobApplicantsLink("resumes")).toBe(true);
    expect(isJobApplicantsLink("workspace", "job-applicants")).toBe(true);
    expect(isJobApplicantsLink("workspace", "applicants")).toBe(true);
    expect(isJobApplicantsLink("workspace", "resumes")).toBe(true);
    expect(isJobApplicantsLink("workspace", "leads")).toBe(false);
  });
});

describe("complete Job Applicants filtering", () => {
  const rows = [
    { career_id: "7d3c7d51-1f75-4e64-a64f-1ae6b27f0b31", first_name: "Ada", last_name: "Lovelace", email: "ada@example.com", position: "Engineer", resume_name: "ada-cv.pdf", resume_type: "application/pdf", status: "new" },
    { career_id: null, first_name: "Grace", last_name: "Hopper", email: "grace@example.com", position: "General application", resume_name: "grace-resume.docx", resume_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", status: "shortlisted" },
  ];

  it("shows job-specific and general applications together by default", () => {
    expect(filterJobApplications(rows)).toHaveLength(2);
  });

  it("filters application type without removing either group from the main screen", () => {
    expect(filterJobApplications(rows, { applicationType: "job" }).map((row) => row.first_name)).toEqual(["Ada"]);
    expect(filterJobApplications(rows, { applicationType: "general" }).map((row) => row.first_name)).toEqual(["Grace"]);
  });

  it("keeps resume file, status and filename search filters in the same applicant list", () => {
    expect(filterJobApplications(rows, { resumeType: "pdf" }).map((row) => row.first_name)).toEqual(["Ada"]);
    expect(filterJobApplications(rows, { resumeType: "word" }).map((row) => row.first_name)).toEqual(["Grace"]);
    expect(filterJobApplications(rows, { status: "shortlisted" }).map((row) => row.first_name)).toEqual(["Grace"]);
    expect(filterJobApplications(rows, { query: "grace-resume" }).map((row) => row.first_name)).toEqual(["Grace"]);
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
