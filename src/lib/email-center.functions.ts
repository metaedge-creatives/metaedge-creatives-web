import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

export const getEmailCenterSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { parseNotificationPreferences } = await import("@/lib/notifications.server");
    const [logs, sent, failed, preferences] = await Promise.all([
      context.supabase.from("email_delivery_logs").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(150),
      context.supabase.from("email_delivery_logs").select("id", { count: "exact", head: true }).eq("status", "sent"),
      context.supabase.from("email_delivery_logs").select("id", { count: "exact", head: true }).eq("status", "failed"),
      context.supabase.from("site_settings").select("value").eq("key", "notification_preferences").maybeSingle(),
    ]);
    if (logs.error) throw logs.error;
    if (sent.error) throw sent.error;
    if (failed.error) throw failed.error;
    if (preferences.error) throw preferences.error;

    const parsedPreferences = parseNotificationPreferences(preferences.data?.value);
    return {
      logs: logs.data ?? [],
      total: logs.count ?? 0,
      sent: sent.count ?? 0,
      failed: failed.count ?? 0,
      notificationsEnabled: Object.values(parsedPreferences).filter(Boolean).length,
      notificationsTotal: Object.keys(parsedPreferences).length,
    };
  });
