import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";

export type NotificationKind = "form" | "application" | "chat" | "applicant_update";
export type NotificationPreferences = Record<NotificationKind, boolean>;

export const defaultNotificationPreferences: NotificationPreferences = {
  form: true,
  application: true,
  chat: true,
  applicant_update: true,
};

export function parseNotificationPreferences(value: unknown): NotificationPreferences {
  const input = value && typeof value === "object" ? value as Partial<Record<NotificationKind, unknown>> : {};
  return {
    form: input.form !== false,
    application: input.application !== false,
    chat: input.chat !== false,
    applicant_update: input.applicant_update !== false,
  };
}

export async function getNotificationPreferences() {
  const { data, error } = await supabaseAdmin.from("site_settings").select("value").eq("key", "notification_preferences").maybeSingle();
  if (error) {
    console.error("Could not read notification preferences", error);
    return { ...defaultNotificationPreferences };
  }
  return parseNotificationPreferences(data?.value);
}

export async function notifyAdmins(input: {
  kind: Exclude<NotificationKind, "applicant_update">;
  eventId: string;
  title: string;
  body: string;
  link?: string;
  email?: string;
  metadata?: Record<string, unknown>;
}) {
  const { error: insertError } = await supabaseAdmin.from("admin_notifications").insert({
    kind: input.kind,
    title: input.title,
    body: input.body,
    link: input.link || null,
    metadata: (input.metadata || {}) as any,
  });
  if (insertError) console.error("Could not save admin notification", insertError);

  const preferences = await getNotificationPreferences();
  if (!preferences[input.kind]) return { sent: 0, skipped: true };

  const { data: adminRows, error: adminError } = await supabaseAdmin.from("admin_emails").select("email");
  if (adminError) console.error("Could not read admin notification emails", adminError);
  const recipients = [...new Set((adminRows || []).map((row) => row.email.trim().toLowerCase()).filter(Boolean))];
  if (recipients.length === 0) recipients.push("info@metaedgecreatives.com");

  let sent = 0;
  for (const [index, recipient] of recipients.entries()) {
    try {
      await sendTemplateEmail("team-notification", recipient, {
        templateData: {
          name: "MetaEdge team",
          email: input.email || recipient,
          message: `${input.title}\n\n${input.body}`,
        },
        ...(input.email ? { replyTo: input.email } : {}),
        idempotencyKey: `admin-${input.kind}-${input.eventId}-${index}`,
      });
      sent += 1;
    } catch (error) {
      console.error(`Admin ${input.kind} notification email failed`, error);
    }
  }
  return { sent, skipped: false };
}
