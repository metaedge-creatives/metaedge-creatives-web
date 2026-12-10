import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Img,
  Button,
  Hr,
} from "@react-email/components";
import {
  defaultEmailDesign,
  emailKinds,
  emailNames,
  fillEmailText,
  type EmailDesign,
  type EmailKind,
} from "@/lib/email-design";
// Email clients cannot resolve website CSS variables; these mirror the site's semantic tokens.
const theme = {
  background: "hsl(0, 0%, 96%)",
  card: "hsl(0, 0%, 100%)",
  foreground: "hsl(0, 0%, 12%)",
  primary: "hsl(350, 78%, 42%)",
  primaryForeground: "hsl(0, 0%, 100%)",
  border: "hsl(0, 0%, 90%)",
};
export function BusinessEmail({
  design,
  data = {},
}: {
  design: EmailDesign;
  data?: Record<string, unknown>;
}) {
  return (
    <Html>
      <Head />
      <Preview>{fillEmailText(design.preheader, data)}</Preview>
      <Body
        style={{
          backgroundColor: theme.background,
          fontFamily: "Arial, sans-serif",
          color: theme.foreground,
          margin: 0,
          padding: "32px 12px",
        }}
      >
        <Container
          style={{ backgroundColor: theme.card, maxWidth: 600, borderRadius: 8, padding: 32 }}
        >
          <Text style={{ color: theme.primary, fontWeight: 700, fontSize: 14 }}>
            MetaEdge Creatives
          </Text>
          {design.blocks.map((b) => (
            <Section key={b.id} style={{ textAlign: b.align }}>
              {b.type === "heading" ? (
                <Heading as="h1" style={{ fontSize: 28, lineHeight: "36px" }}>
                  {fillEmailText(b.text, data)}
                </Heading>
              ) : b.type === "text" ? (
                <Text style={{ fontSize: 16, lineHeight: "26px", whiteSpace: "pre-line" }}>
                  {fillEmailText(b.text, data)}
                </Text>
              ) : b.type === "image" && b.url ? (
                <Img
                  src={b.url}
                  alt={b.text}
                  width="536"
                  style={{ maxWidth: "100%", height: "auto" }}
                />
              ) : b.type === "button" && b.url ? (
                <Button
                  href={b.url}
                  style={{
                    backgroundColor: theme.primary,
                    color: theme.primaryForeground,
                    borderRadius: 6,
                    padding: "14px 22px",
                    fontSize: 14,
                  }}
                >
                  {fillEmailText(b.text, data)}
                </Button>
              ) : b.type === "divider" ? (
                <Hr style={{ borderColor: theme.border, margin: "24px 0" }} />
              ) : null}
            </Section>
          ))}
        </Container>
      </Body>
    </Html>
  );
}
export const businessTemplates = Object.fromEntries(
  emailKinds.map((kind) => [
    kind,
    {
      displayName: emailNames[kind],
      subject: (data: Record<string, unknown>) =>
        fillEmailText(
          (data["design"] as EmailDesign | undefined)?.subject ?? defaultEmailDesign(kind).subject,
          data,
        ),
      component: (data: Record<string, unknown>) => (
        <BusinessEmail
          design={
            (data["design"] as EmailDesign | undefined) ?? defaultEmailDesign(kind as EmailKind)
          }
          data={data}
        />
      ),
      previewData: {
        name: "Jordan",
        email: "jordan@example.com",
        position: "Designer",
        message: "I would like to discuss a new project.",
      },
    },
  ]),
);
