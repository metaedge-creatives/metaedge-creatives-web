import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

export const listAdminNotifications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase.from("admin_notifications").select("*").order("created_at", { ascending: false }).limit(150);
    if (error) throw error;
    return data;
  });

export const markAdminNotificationRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("admin_notifications").update({ read_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const markAllAdminNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("admin_notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
    if (error) throw error;
    return { ok: true };
  });

export const getAdminNotificationPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { getNotificationPreferences } = await import("@/lib/notifications.server");
    return getNotificationPreferences();
  });

export const saveAdminNotificationPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ form: z.boolean(), application: z.boolean(), chat: z.boolean(), applicant_update: z.boolean() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("site_settings").upsert({ key: "notification_preferences", enabled: true, value: data, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) throw error;
    return { ok: true };
  });

export const sendTestAdminEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data: authData } = await context.supabase.auth.getUser();
    const email = authData.user?.email;
    if (!email) throw new Error("Your account has no email address");
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      await sendTemplateEmail("team-notification", email, {
        templateData: {
          name: authData.user?.user_metadata?.full_name || "MetaEdge team",
          email,
          message: "Your MetaEdge email notifications are connected. New applications, enquiries and chats will appear here and in your notification center.",
        },
        idempotencyKey: `test-admin-email-${context.userId}-${Date.now()}`,
      });
      return { ok: true, email };
    } catch (error) {
      console.error("Test admin email failed", error);
      throw new Error("The test email could not be sent. Check the sender domain in Resend and try again.");
    }
  });
