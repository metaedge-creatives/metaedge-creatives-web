import { describe, expect, it } from "vitest";
import { backupTables, parseBackup } from "@/lib/backup.functions";

describe("portable website backups", () => {
  it("includes content, submissions, chats, applications, settings and notification history", () => {
    expect(backupTables).toEqual(expect.arrayContaining([
      "blog_posts", "builder_pages", "careers", "chat_conversations", "chat_messages",
      "job_applications", "application_updates", "website_submissions", "site_settings", "admin_notifications", "email_delivery_logs",
    ]));
  });

  it("accepts resume files only from the private applications folder", () => {
    const backup = {
      version: 1 as const,
      exportedAt: new Date().toISOString(),
      tables: { job_applications: [{ id: "application-1", email: "candidate@example.com" }] },
      files: [{ path: "applications/application-1-resume.pdf", name: "resume.pdf", type: "application/pdf", contentBase64: "dGVzdA==" }],
    };
    expect(parseBackup(backup).files).toHaveLength(1);
    expect(() => parseBackup({ ...backup, files: [{ ...backup.files[0], path: "private/other-file.pdf" }] })).toThrow("invalid resume file");
  });
});
