import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Visitors have no account: each chat is protected by a random token only the
// visitor's browser holds, checked on every call before touching the database.
const startSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(5).max(30),
  page: z.string().max(500).optional(),
});
const accessSchema = z.object({ id: z.string().uuid(), token: z.string().uuid() });
const sendSchema = accessSchema.extend({ body: z.string().trim().min(1).max(2000) });

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function checkAccess(db: Awaited<ReturnType<typeof admin>>, id: string, token: string) {
  const { data } = await db.from("chat_conversations").select("id").eq("id", id).eq("visitor_token", token).maybeSingle();
  if (!data) throw new Error("Chat not found");
}

export const startChat = createServerFn({ method: "POST" })
  .inputValidator((d) => startSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: row, error } = await db.from("chat_conversations")
      .insert({ visitor_name: data.name, visitor_email: data.email, visitor_phone: data.phone, page: data.page ?? null })
      .select("id, visitor_token").single();
    if (error || !row) throw new Error("Could not start chat");
    try {
      const { notifyAdmins } = await import("@/lib/notifications.server");
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      await notifyAdmins({
        kind: "chat",
        eventId: row.id,
        title: `New live chat from ${data.name}`,
        body: `${data.name} started a chat. Open Admin → Live chat to reply.`,
        link: "/admin?section=chats",
        email: data.email,
        metadata: { conversationId: row.id },
      });
      await sendTemplateEmail("chat-started", data.email, {
        templateData: { name: data.name, email: data.email },
        idempotencyKey: `chat-started-${row.id}`,
      });
    } catch (notificationError) {
      console.error("Chat notification failed", notificationError);
    }
    return { id: row.id, token: row.visitor_token };
  });

export const getChatMessages = createServerFn({ method: "POST" })
  .inputValidator((d) => accessSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    await checkAccess(db, data.id, data.token);
    const { data: rows } = await db.from("chat_messages").select("id, sender, body, created_at")
      .eq("conversation_id", data.id).order("created_at").limit(500);
    return rows ?? [];
  });

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => sendSchema.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    await checkAccess(db, data.id, data.token);
    const { error } = await db.from("chat_messages").insert({ conversation_id: data.id, sender: "visitor", body: data.body });
    if (error) throw new Error("Could not send message");
    return { ok: true };
  });
