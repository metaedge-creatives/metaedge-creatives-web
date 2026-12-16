import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { formatInterviewSchedule } from "@/lib/interview";

const applicationStatuses = ["new", "reviewing", "shortlisted", "interview", "offered", "hired", "rejected"] as const;
const allowedResumeTypes: Record<string, string> = {
  "application/pdf": "application/pdf",
  "application/msword": "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function cleanFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120) || "resume.pdf";
}

function resumeType(file: File) {
  if (allowedResumeTypes[file.type]) return allowedResumeTypes[file.type];
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "application/pdf";
  if (extension === "doc") return "application/msword";
  if (extension === "docx") return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return null;
}

function parseApplication(input: unknown) {
  if (!(input instanceof FormData)) throw new Error("Application form data is required");
  const get = (key: string) => String(input.get(key) || "").trim();
  const fields = z.object({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().min(3).max(60),
    address: z.string().trim().min(2).max(500),
    position: z.string().trim().min(1).max(200),
    careerId: z.string().uuid().optional().or(z.literal("")),
    portfolioUrl: z.string().trim().max(1000).optional(),
  }).parse({
    firstName: get("first_name"),
    lastName: get("last_name"),
    email: get("email"),
    phone: get("phone"),
    address: get("address"),
    position: get("position"),
    careerId: get("career_id"),
    portfolioUrl: get("portfolioUrl") || get("portfolio_url"),
  });
  const resume = input.get("resume");
  if (!(resume instanceof File) || resume.size === 0) throw new Error("Please attach your resume");
  if (resume.size > 10 * 1024 * 1024) throw new Error("Your resume must be 10 MB or smaller");
  const contentType = resumeType(resume);
  if (!contentType) throw new Error("Please upload a PDF, DOC or DOCX resume");
  return { fields, resume, contentType };
}

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

export const submitJobApplication = createServerFn({ method: "POST" })
  .inputValidator(parseApplication)
  .handler(async ({ data }) => {
    const { fields, resume, contentType } = data;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const resumeName = cleanFileName(resume.name);
    const resumePath = `applications/${id}-${resumeName}`;
    const { error: uploadError } = await supabaseAdmin.storage.from("resumes").upload(resumePath, resume, { contentType, upsert: false });
    if (uploadError) throw new Error("Your resume could not be uploaded. Please try again.");

    const { error: insertError } = await supabaseAdmin.from("job_applications").insert({
      id,
      career_id: fields.careerId || null,
      first_name: fields.firstName,
      last_name: fields.lastName,
      email: fields.email.toLowerCase(),
      phone: fields.phone,
      address: fields.address,
      position: fields.position,
      portfolio_url: fields.portfolioUrl || null,
      resume_path: resumePath,
      resume_name: resumeName,
      resume_type: contentType,
      resume_size: resume.size,
    });
    if (insertError) {
      await supabaseAdmin.storage.from("resumes").remove([resumePath]);
      throw new Error("Your application could not be saved. Please try again.");
    }

    let deliveredToCrm = false;
    try {
      const { postLeadToCrm } = await import("@/lib/crm.server");
      const crm = await postLeadToCrm({
        kind: "job_application",
        name: `${fields.firstName} ${fields.lastName}`,
        email: fields.email,
        phone: fields.phone,
        message: `Application for ${fields.position}. Resume is stored privately in the website admin portal.`,
        page: "/careers",
      });
      deliveredToCrm = crm.ok;
    } catch (error) {
      console.error("Application CRM delivery failed", error);
    }

    try {
      const hub = new FormData();
      hub.append("full_name", `${fields.firstName} ${fields.lastName}`);
      hub.append("email", fields.email);
      hub.append("phone", fields.phone);
      hub.append("position", fields.position);
      if (fields.portfolioUrl) hub.append("portfolioUrl", fields.portfolioUrl);
      hub.append("resume", resume, resumeName);
      const response = await fetch("https://workspace.metaedgecreatives.com/api/public/job-applications", { method: "POST", body: hub });
      if (!response.ok) console.error(`Workspace Hub application delivery failed [${response.status}]`);
    } catch (error) {
      console.error("Workspace Hub application delivery failed", error);
    }

    await supabaseAdmin.from("website_submissions").insert({
      kind: "job_application",
      name: `${fields.firstName} ${fields.lastName}`,
      email: fields.email,
      phone: fields.phone,
      message: `Application for ${fields.position}`,
      page: "/careers",
      delivered_to_crm: deliveredToCrm,
    });

    try {
      const { notifyAdmins } = await import("@/lib/notifications.server");
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      await notifyAdmins({
        kind: "application",
        eventId: id,
        title: `New application: ${fields.position}`,
        body: `${fields.firstName} ${fields.lastName} applied for ${fields.position}. Their resume is ready in Admin → ${fields.careerId ? "Job Applicants" : "Applicants"}.`,
        link: fields.careerId ? "/admin?section=job-applicants" : "/admin?section=applicants",
        email: fields.email,
        metadata: { applicationId: id },
      });
      await sendTemplateEmail("application-received", fields.email, {
        templateData: { name: fields.firstName, email: fields.email, position: fields.position },
        idempotencyKey: `application-received-${id}`,
      });
    } catch (error) {
      console.error("Application notification failed", error);
    }

    return { ok: true, id };
  });

export const listJobApplications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    status: z.enum(applicationStatuses).optional(),
    scope: z.enum(["job", "general", "resumes"]).optional(),
  }).parse(data || {}))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    let query = context.supabase.from("job_applications").select("*").order("created_at", { ascending: false }).limit(300);
    if (data.status) query = query.eq("status", data.status);
    if (data.scope === "job") query = query.not("career_id", "is", null);
    if (data.scope === "general") query = query.is("career_id", null);
    if (data.scope === "resumes") query = query.not("resume_path", "is", null);
    const { data: applications, error } = await query;
    if (error) throw error;
    return applications;
  });

export const getApplicationUpdates = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ applicationId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: updates, error } = await context.supabase.from("application_updates").select("*").eq("application_id", data.applicationId).order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    return updates;
  });

export const getResumeDownloadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ applicationId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: application, error } = await context.supabase.from("job_applications").select("resume_path").eq("id", data.applicationId).single();
    if (error) throw error;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error: signedError } = await supabaseAdmin.storage.from("resumes").createSignedUrl(application.resume_path, 300);
    if (signedError) throw signedError;
    return { url: signed.signedUrl };
  });

export const updateJobApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    applicationId: z.string().uuid(),
    status: z.enum(applicationStatuses),
    notes: z.string().max(5000),
    message: z.string().max(3000),
    notifyCandidate: z.boolean(),
  }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: application, error } = await context.supabase.from("job_applications").update({
      status: data.status,
      admin_notes: data.notes,
      updated_at: new Date().toISOString(),
    }).eq("id", data.applicationId).select("*").single();
    if (error) throw error;

    let emailSent = false;
    if (data.notifyCandidate) {
      try {
        const { getNotificationPreferences } = await import("@/lib/notifications.server");
        const preferences = await getNotificationPreferences();
        if (preferences.applicant_update) {
          const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
          await sendTemplateEmail("application-update", application.email, {
            templateData: {
              name: application.first_name,
              email: application.email,
              position: application.position,
              status: data.status.replace(/_/g, " "),
              update: data.message || `Your application status is now ${data.status.replace(/_/g, " ")}.`,
              message: data.message || `Your application status is now ${data.status.replace(/_/g, " ")}.`,
            },
            idempotencyKey: `application-update-${data.applicationId}-${Date.now()}`,
          });
          emailSent = true;
        }
      } catch (error) {
        console.error("Candidate application update email failed", error);
      }
    }

    const { error: historyError } = await context.supabase.from("application_updates").insert({
      application_id: data.applicationId,
      status: data.status,
      message: data.message,
      email_sent: emailSent,
      created_by: context.userId,
    });
    if (historyError) throw historyError;
    return { ok: true, emailSent };
  });

export const deleteJobApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ applicationId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: application, error: readError } = await context.supabase.from("job_applications").select("resume_path").eq("id", data.applicationId).single();
    if (readError) throw readError;
    const { error } = await context.supabase.from("job_applications").delete().eq("id", data.applicationId);
    if (error) throw error;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: storageError } = await supabaseAdmin.storage.from("resumes").remove([application.resume_path]);
    if (storageError) console.error("Application resume cleanup failed", storageError);
    return { ok: true };
  });

export const scheduleInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({
    applicationId: z.string().uuid(),
    interviewAt: z.string().refine((value) => !Number.isNaN(new Date(value).getTime()), "Choose a valid interview date and time"),
    timeZone: z.string().max(100).default("UTC"),
    location: z.string().trim().min(2, "Add an office address or meeting link").max(1000),
    message: z.string().trim().max(3000),
  }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const schedule = formatInterviewSchedule(data.interviewAt, data.timeZone);
    const { data: application, error } = await context.supabase.from("job_applications").update({
      status: "interview",
      interview_at: new Date(data.interviewAt).toISOString(),
      interview_location: data.location,
      interview_message: data.message,
      updated_at: new Date().toISOString(),
    }).eq("id", data.applicationId).select("*").single();
    if (error) throw error;

    let emailSent = false;
    try {
      const { getNotificationPreferences } = await import("@/lib/notifications.server");
      const preferences = await getNotificationPreferences();
      if (preferences.applicant_update) {
        const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
        await sendTemplateEmail("interview-invitation", application.email, {
          templateData: {
            name: application.first_name,
            email: application.email,
            position: application.position,
            interview_date: schedule.date,
            interview_time: schedule.time,
            interview_location: data.location,
            interview_message: data.message || "We look forward to speaking with you.",
          },
          idempotencyKey: `interview-invitation-${data.applicationId}-${Date.now()}`,
        });
        emailSent = true;
      }
    } catch (error) {
      console.error("Interview invitation email failed", error);
    }

    const historyMessage = `Interview: ${schedule.date} at ${schedule.time}\n${data.location}${data.message ? `\n\n${data.message}` : ""}`;
    const { error: historyError } = await context.supabase.from("application_updates").insert({
      application_id: data.applicationId,
      status: "interview",
      message: historyMessage,
      email_sent: emailSent,
      created_by: context.userId,
    });
    if (historyError) throw historyError;
    return { ok: true, emailSent };
  });
