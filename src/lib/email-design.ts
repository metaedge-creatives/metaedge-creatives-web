import { z } from "zod";
const link = z.string().max(2000).refine((v) => !v || /^https:\/\/[^\s]+$/i.test(v), "Use a secure https address.");
export const emailBlockSchema = z.object({
  id: z.string().min(1).max(100),
  type: z.enum(["heading", "text", "image", "button", "divider"]),
  text: z.string().max(10000),
  url: link,
  align: z.enum(["left", "center", "right"]),
});
export const emailDesignSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  preheader: z.string().max(300),
  blocks: z.array(emailBlockSchema).min(1).max(50),
});
export type EmailDesign = z.infer<typeof emailDesignSchema>;
export type EmailBlock = z.infer<typeof emailBlockSchema>;
export type EmailDesignData = Record<string, unknown>;
export const emailKinds = ["contact-received", "application-received", "application-update", "interview-invitation", "password-reset", "team-notification", "chat-started"] as const;
export type EmailKind = (typeof emailKinds)[number];
const defaults: Record<EmailKind, { name: string; subject: string; heading: string; text: string }> = {
  "contact-received": {
    name: "Contact acknowledgement",
    subject: "We received your message | MetaEdge Creatives",
    heading: "Thanks for reaching out, {{name}}.",
    text: "Your message has reached the MetaEdge Creatives team. We will review your enquiry and get back to you soon.\n\n{{message}}",
  },
  "application-received": {
    name: "Application acknowledgement",
    subject: "Application received: {{position}} | MetaEdge Creatives",
    heading: "Your next chapter starts here, {{name}}.",
    text: "Thank you for applying for {{position}}. Your application and resume are safely with our hiring team. We will review your experience and contact you about the next steps.",
  },
  "application-update": {
    name: "Application status update",
    subject: "Application update: {{position}} | MetaEdge Creatives",
    heading: "A new update on your application, {{name}}.",
    text: "Here is the latest update for {{position}}.\n\nStatus: {{status}}\n\n{{update}}\n\nIf you have any questions, simply reply to this email.",
  },
  "interview-invitation": {
    name: "Interview invitation",
    subject: "Interview invitation: {{position}} | MetaEdge Creatives",
    heading: "You're invited to an interview, {{name}}.",
    text: "We were impressed by your application for {{position}} and would like to meet you.\n\nDate: {{interview_date}}\nTime: {{interview_time}}\nLocation / meeting link: {{interview_location}}\n\n{{interview_message}}\n\nIf the time does not work for you, reply to this email and we will arrange an alternative.",
  },
  "password-reset": {
    name: "Six-digit password reset",
    subject: "Your six-digit password reset code | MetaEdge Creatives",
    heading: "Let's get you back in, {{name}}.",
    text: "Use this six-digit code to reset your password:\n\n{{code}}\n\nThis code expires in 10 minutes. If you didn't request it, you can safely ignore this email.",
  },
  "team-notification": {
    name: "Admin activity notification",
    subject: "New website activity | MetaEdge Creatives",
    heading: "New activity on your website.",
    text: "{{message}}",
  },
  "chat-started": {
    name: "Chat acknowledgement",
    subject: "Your MetaEdge chat is ready | MetaEdge Creatives",
    heading: "Let's create something great, {{name}}.",
    text: "Thanks for starting a chat with MetaEdge Creatives. Our team has been notified and will reply in the chat shortly. You can return to the website at any time to continue the conversation.",
  },
};
export const emailNames = Object.fromEntries(emailKinds.map((k) => [k, defaults[k].name])) as Record<EmailKind, string>;
export const emailKindLabels = emailNames;
export function defaultEmailDesign(kind: EmailKind): EmailDesign {
  const d = defaults[kind];
  return {
    subject: d.subject,
    preheader: d.text.split("\n")[0] ?? "",
    blocks: [
      { id: `${kind}-heading`, type: "heading", text: d.heading, url: "", align: "left" },
      { id: `${kind}-body`, type: "text", text: d.text, url: "", align: "left" },
      { id: `${kind}-divider`, type: "divider", text: "", url: "", align: "left" },
      { id: `${kind}-footer`, type: "text", text: "MetaEdge Creatives\nInnovate, Create, Elevate\ninfo@metaedgecreatives.com", url: "", align: "left" },
    ],
  };
}
export function fillEmailText(text: string, data: Record<string, unknown>): string {
  return text.replace(/\{\{(name|email|message|position|code|status|update|interview_date|interview_time|interview_location|interview_message)\}\}/g, (match, key: string) => typeof data[key] === "string" ? String(data[key]) : match);
}
export function readEmailDesigns(value: unknown): Partial<Record<EmailKind, EmailDesign>> {
  if (!value || typeof value !== "object") return {};
  const out: Partial<Record<EmailKind, EmailDesign>> = {};
  for (const kind of emailKinds) {
    const result = emailDesignSchema.safeParse((value as Record<string, unknown>)[kind]);
    if (result.success) out[kind] = result.data;
  }
  return out;
}
