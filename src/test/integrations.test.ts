import { describe, expect, it } from "vitest";
import { buildJobApplicationForm, buildLeadPayload, normalizeUrl } from "@/lib/integrations";

describe("job applications sent to Workspace Hub", () => {
  it("joins first and last name and attaches the resume", () => {
    const resume = new File(["cv"], "cv.pdf", { type: "application/pdf" });
    const fd = buildJobApplicationForm({ firstName: "Ada", lastName: "Lovelace", email: "ada@x.com", phone: "123", address: "1 Main St", position: "Designer", portfolioUrl: "ada.dev", resume });
    expect(fd.get("full_name")).toBe("Ada Lovelace");
    expect(fd.get("position")).toBe("Designer");
    expect(fd.get("portfolio_url")).toBe("https://ada.dev");
    expect(fd.get("cover_letter")).toBe("Address: 1 Main St");
    expect((fd.get("resume") as File).name).toBe("cv.pdf");
  });
  it("leaves the link alone when it already has a scheme", () => {
    expect(normalizeUrl("http://a.com")).toBe("http://a.com");
    expect(normalizeUrl("  ")).toBe("");
  });
});

describe("leads sent to the CRM", () => {
  it("trims fields and records the page", () => {
    expect(buildLeadPayload({ name: " Bo ", email: "bo@x.com" }, "https://site/contact")).toMatchObject({ kind: "contact", name: "Bo", email: "bo@x.com", page: "https://site/contact", _hp: "" });
  });
  it("leaves out empty fields so the CRM never gets an empty email", () => {
    const p = buildLeadPayload({ name: "Bo", email: "  ", phone: "+15551234567" }, "", "newsletter");
    expect(p).not.toHaveProperty("email");
    expect(p).toMatchObject({ kind: "newsletter", phone: "+15551234567" });
  });
});
