import React from "react";
import { render } from "@react-email/render";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { sendResendEmail } from "@/lib/resend.server";
import { defaultEmailDesign, emailKinds, fillEmailText, readEmailDesigns, type EmailDesign, type EmailDesignData, type EmailKind } from "@/lib/email-design";
import { BusinessEmail } from "@/lib/email-templates/business";

export type SendTemplateEmailOptions = {
  templateData?: Record<string, unknown>;
  replyTo?: string;
  idempotencyKey?: string;
};

export type SendTemplateEmailResult = { sent: true; id: string };

function publicServerClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function loadEmailDesign(kind: EmailKind): Promise<EmailDesign> {
  try {
    const { data, error } = await publicServerClient().from("site_settings").select("value").eq("key", "email_templates").maybeSingle();
    if (error) return defaultEmailDesign(kind);
    const saved = readEmailDesigns(data?.value)[kind];
    return saved || defaultEmailDesign(kind);
  } catch {
    return defaultEmailDesign(kind);
  }
}

async function recordDelivery(input: {
  kind: EmailKind;
  recipient: string;
  subject: string;
  status: "sent" | "failed";
  providerId?: string;
  errorMessage?: string;
}) {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("email_delivery_logs").insert({
      template: input.kind,
      recipient: input.recipient,
      subject: input.subject,
      status: input.status,
      provider_id: input.providerId || null,
      error_message: input.errorMessage || null,
    });
    if (error) console.error("Could not record email delivery", error);
  } catch (error) {
    console.error("Could not record email delivery", error);
  }
}

export async function sendTemplateEmail(kind: EmailKind, to: string, options: SendTemplateEmailOptions = {}): Promise<SendTemplateEmailResult> {
  if (!emailKinds.includes(kind)) throw new Error(`Unknown email template: ${kind}`);
  const design = await loadEmailDesign(kind);
  const values = { ...options.templateData } as EmailDesignData;
  const element = React.createElement(BusinessEmail, { design, data: values });
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  const subject = fillEmailText(design.subject, values);
  try {
    const result = await sendResendEmail({
      to,
      subject,
      html,
      text,
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
      ...(options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : {}),
    });
    await recordDelivery({ kind, recipient: to, subject, status: "sent", providerId: result.id });
    return { sent: true, id: result.id };
  } catch (error) {
    await recordDelivery({
      kind,
      recipient: to,
      subject,
      status: "failed",
      errorMessage: error instanceof Error ? error.message.slice(0, 500) : "Email send failed",
    });
    throw error;
  }
}
