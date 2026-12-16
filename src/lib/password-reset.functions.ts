import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateResetCode, hashResetCode, isValidResetCode, MAX_RESET_CODE_ATTEMPTS, RESET_CODE_TTL_MS } from "@/lib/password-reset-core";

const requestSchema = z.object({
  email: z.string().trim().email().max(320),
  portal: z.enum(["admin", "client"]),
});

const resetSchema = requestSchema.extend({
  code: z.string().trim().refine(isValidResetCode, "Enter the six-digit code"),
  password: z.string().min(8, "Use at least 8 characters").max(128),
});

async function findUserByEmail(email: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((candidate) => candidate.email?.toLowerCase() === email);
    if (user) return user;
    if (data.users.length < 200) break;
  }
  return null;
}

async function isAdminUser(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("user_roles").select("id").eq("user_id", userId).eq("role", "admin").maybeSingle();
  return Boolean(data);
}

export const requestPasswordReset = createServerFn({ method: "POST" })
  .inputValidator((data) => requestSchema.parse(data))
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    const user = await findUserByEmail(email);
    if (!user || (data.portal === "admin" && !(await isAdminUser(user.id)))) return { ok: true };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: recent } = await supabaseAdmin
      .from("password_reset_codes")
      .select("created_at")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (recent && Date.now() - new Date(recent.created_at).getTime() < 60_000) return { ok: true };

    const random = crypto.getRandomValues(new Uint32Array(1))[0] || 0;
    const code = generateResetCode(random);
    await supabaseAdmin.from("password_reset_codes").update({ consumed_at: new Date().toISOString() }).eq("email", email).is("consumed_at", null);
    const { data: resetRow, error } = await supabaseAdmin.from("password_reset_codes").insert({
      user_id: user.id,
      email,
      code_hash: await hashResetCode(email, code),
      expires_at: new Date(Date.now() + RESET_CODE_TTL_MS).toISOString(),
    }).select("id").single();
    if (error) throw error;

    try {
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      await sendTemplateEmail("password-reset", email, {
        templateData: {
          name: user.user_metadata?.full_name || "there",
          email,
          code,
          message: "Use this six-digit code within 10 minutes to choose a new password.",
        },
        idempotencyKey: `password-reset-${resetRow.id}`,
      });
    } catch (error) {
      console.error("Password reset email could not be sent", error);
    }
    return { ok: true };
  });

export const resetPasswordWithCode = createServerFn({ method: "POST" })
  .inputValidator((data) => resetSchema.parse(data))
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: resetRow } = await supabaseAdmin
      .from("password_reset_codes")
      .select("id,user_id,code_hash,expires_at,attempts")
      .eq("email", email)
      .is("consumed_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const invalidMessage = "That code is invalid or has expired. Request a new code and try again.";
    if (!resetRow || resetRow.attempts >= MAX_RESET_CODE_ATTEMPTS || new Date(resetRow.expires_at).getTime() <= Date.now()) {
      throw new Error(invalidMessage);
    }
    if (resetRow.code_hash !== await hashResetCode(email, data.code)) {
      await supabaseAdmin.from("password_reset_codes").update({ attempts: resetRow.attempts + 1 }).eq("id", resetRow.id);
      throw new Error(invalidMessage);
    }
    if (data.portal === "admin" && !(await isAdminUser(resetRow.user_id))) throw new Error(invalidMessage);

    const { error } = await supabaseAdmin.auth.admin.updateUserById(resetRow.user_id, { password: data.password });
    if (error) {
      console.error("Password update failed", error);
      throw new Error("Your password could not be changed. Please request a new code and try again.");
    }
    await supabaseAdmin.from("password_reset_codes").update({ consumed_at: new Date().toISOString() }).eq("id", resetRow.id);
    return { ok: true };
  });
