import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { leadSchema } from "./crm-lead";
import { CrmNotConfigured, postLeadToCrm, readLeadsFromCrm } from "./crm.server";

/** Public: every website form sends its lead here; the server adds the CRM access key. */
export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((d) => leadSchema.parse(d))
  .handler(async ({ data }) => {
    if (!data.email && !data.phone) throw new Error("Please add an email address or phone number.");
    if (data._hp) return { ok: true };
    let delivered = false;
    try {
      delivered = (await postLeadToCrm(data)).ok;
    } catch (e) {
      console.error(e instanceof CrmNotConfigured ? "WEBSITE_ACCESS_KEY missing" : "CRM delivery failed", e);
    }
    // Every submission is also kept on the website, so it shows in Admin → Website Workspace.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: submission, error } = await supabaseAdmin.from("website_submissions").insert({
      kind: data.kind, name: data.name ?? null, email: data.email ?? null, phone: data.phone ?? null,
      company: data.company ?? null, message: data.message ?? null, page: data.page ?? null, delivered_to_crm: delivered,
    }).select("id").single();
    if (error) console.error("Could not save submission", error);
    if (error && !delivered) throw new Error("We couldn't send your message. Please try again or email us directly.");

    // Chats and applications send their own richer notifications at the point they are created.
    if (data.kind !== "chat" && data.kind !== "job_application") {
      try {
        const { notifyAdmins } = await import("@/lib/notifications.server");
        await notifyAdmins({
          kind: "form",
          eventId: submission?.id || crypto.randomUUID(),
          title: data.kind === "newsletter" ? "New newsletter subscription" : "New website form submission",
          body: `${data.name || data.email || "A visitor"} submitted the ${data.kind} form.${data.message ? `\n\n${data.message}` : ""}`,
          link: "/admin?section=workspace&tab=leads",
          email: data.email || undefined,
          metadata: { submissionId: submission?.id, kind: data.kind },
        });
        if (data.kind === "contact" && data.email) {
          const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
          await sendTemplateEmail("contact-received", data.email, {
            templateData: { name: data.name || "there", email: data.email, message: data.message || "" },
            idempotencyKey: `contact-received-${submission?.id || crypto.randomUUID()}`,
          });
        }
      } catch (notificationError) {
        console.error("Form notification failed", notificationError);
      }
    }
    return { ok: true };
  });

/** Admin only: read back leads this website sent, with their current CRM status. */
export const listCrmLeads = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ limit: z.number().int().min(1).max(200).default(25) }))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required");
    try {
      return await readLeadsFromCrm({ limit: data.limit });
    } catch (e) {
      if (e instanceof CrmNotConfigured) return { leads: [], error: "The CRM access key hasn't been added yet." };
      throw e;
    }
  });
