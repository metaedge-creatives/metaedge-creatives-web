import { describe, expect, it } from "vitest";
import { defaultEmailDesign, emailDesignSchema, fillEmailText } from "@/lib/email-design";
import { formatInterviewSchedule } from "@/lib/interview";

describe("interview invitations", () => {
  it("formats the selected instant in the admin's time zone", () => {
    const result = formatInterviewSchedule("2026-12-20T09:00:00.000Z", "Asia/Karachi");
    expect(result.date).toContain("December 20, 2026");
    expect(result.time).toContain("02:00 PM");
  });

  it("uses the supplied schedule, location and note in the candidate email", () => {
    const design = defaultEmailDesign("interview-invitation");
    expect(emailDesignSchema.safeParse(design).success).toBe(true);
    const text = design.blocks.map((block) => fillEmailText(block.text, {
      interview_date: "Sunday, December 20, 2026",
      interview_time: "02:00 PM PKT",
      interview_location: "https://meet.google.com/example",
      interview_message: "Please bring your resume.",
    })).join("\n");
    expect(text).toContain("Sunday, December 20, 2026");
    expect(text).toContain("02:00 PM PKT");
    expect(text).toContain("https://meet.google.com/example");
    expect(text).toContain("Please bring your resume.");
  });
});
