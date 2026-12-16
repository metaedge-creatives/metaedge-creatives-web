const RESEND_API_URL = "https://api.resend.com/emails";

export type ResendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  idempotencyKey?: string;
};

export async function sendResendEmail(input: ResendEmailInput) {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");
  const from = process.env["RESEND_FROM_EMAIL"]?.trim() || "MetaEdge Creatives <info@metaedgecreatives.com>";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
  if (input.idempotencyKey) headers["Idempotency-Key"] = input.idempotencyKey;

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(input.replyTo ? { reply_to: input.replyTo } : {}),
    }),
  });
  const body = await response.text();
  if (!response.ok) {
    console.error(`Resend request failed [${response.status}]: ${body}`);
    throw new Error(`Email provider request failed [${response.status}]`);
  }

  let id = "";
  try {
    id = (JSON.parse(body) as { id?: string }).id || "";
  } catch {
    // Resend returned a successful response without a JSON body.
  }
  console.log(`Resend email sent${id ? `: ${id}` : ""}`);
  return { id };
}
