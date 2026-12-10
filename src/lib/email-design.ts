import { z } from "zod";
const link = z
  .string()
  .max(2000)
  .refine((v) => !v || /^https:\/\/[^\s]+$/i.test(v), "Use a secure https address.");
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
export const emailKinds = [
  "contact-received",
  "application-received",
  "team-notification",
  "chat-started",
] as const;
export type EmailKind = (typeof emailKinds)[number];
const defaults: Record<
  EmailKind,
  { name: string; subject: string; heading: string; text: string }
> = {
  "contact-received": {
    name: "Contact acknowledgement",
    subject: "We received your message | MetaEdge Creatives",
    heading: "Thanks for reaching out, {{name}}.",
    text: "Your message has reached the MetaEdge Creatives team. We will review your enquiry and get back to you soon.",
  },
  "application-received": {
    name: "Application acknowledgement",
    subject: "Application received | MetaEdge Creatives",
    heading: "Your application is with us, {{name}}.",
    text: "Thank you for applying for {{position}}. Our team will review your application and contact you if your experience matches the role.",
  },
  "team-notification": {
    name: "New enquiry notification",
    subject: "New website enquiry | MetaEdge Creatives",
    heading: "A new enquiry has arrived.",
    text: "From: {{name}}\nEmail: {{email}}\n\n{{message}}",
  },
  "chat-started": {
    name: "Chat acknowledgement",
    subject: "Your conversation | MetaEdge Creatives",
    heading: "Let’s keep the conversation going, {{name}}.",
    text: "Thank you for contacting MetaEdge Creatives. Our team will respond to your conversation as soon as possible.",
  },
};
export const emailNames = Object.fromEntries(
  emailKinds.map((k) => [k, defaults[k].name]),
) as Record<EmailKind, string>;
export function defaultEmailDesign(kind: EmailKind): EmailDesign {
  const d = defaults[kind];
  return {
    subject: d.subject,
    preheader: d.text.split("\n")[0] ?? "",
    blocks: [
      { id: `${kind}-heading`, type: "heading", text: d.heading, url: "", align: "left" },
      { id: `${kind}-body`, type: "text", text: d.text, url: "", align: "left" },
      { id: `${kind}-divider`, type: "divider", text: "", url: "", align: "left" },
      {
        id: `${kind}-footer`,
        type: "text",
        text: "MetaEdge Creatives\nInnovate, Create, Elevate\ninfo@metaedgecreatives.com",
        url: "",
        align: "left",
      },
    ],
  };
}
export function fillEmailText(text: string, data: Record<string, unknown>): string {
  return text.replace(/\{\{(name|email|message|position)\}\}/g, (match, key: string) =>
    typeof data[key] === "string" ? String(data[key]) : match,
  );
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
