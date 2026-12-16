import { Body, Button, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text } from "@react-email/components";
import { defaultEmailDesign, emailKinds, emailNames, fillEmailText, type EmailDesign, type EmailKind } from "@/lib/email-design";

const font = "'Plus Jakarta Sans', 'Poppins', Arial, sans-serif";
const theme = { primary: "#c41e3a", dark: "#3b0a18", foreground: "#35101a", muted: "#66545b", border: "#efdce1" };
export const EMAIL_LOGO_URL = "https://raw.githubusercontent.com/metaedge-creatives/metaedgecreatives.com/main/dist-backup/public/logo-email.png";

export function BusinessEmail({ design, data = {} }: { design: EmailDesign; data?: Record<string, unknown> }) {
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{fillEmailText(design.preheader, data)}</Preview>
      <Body style={{ backgroundColor: "#ffffff", fontFamily: font, color: theme.foreground, margin: 0, padding: "28px 12px" }}>
        <Container style={{ maxWidth: 640, margin: "0 auto" }}>
          <Section style={{ backgroundColor: theme.dark, backgroundImage: "linear-gradient(135deg, #3b0a18 0%, #76152c 100%)", borderRadius: "28px", padding: "34px 36px" }}>
            <Img src={EMAIL_LOGO_URL} alt="MetaEdge Creatives" width="82" height="73" style={{ backgroundColor: "#ffffff", borderRadius: "16px", display: "block", margin: "0 0 20px", padding: "6px" }} />
            <Text style={{ color: "#ffffff", fontFamily: font, fontSize: "25px", fontWeight: 800, letterSpacing: "-0.7px", margin: 0 }}>MetaEdge <span style={{ color: "#f3b5c2" }}>Creatives</span></Text>
            <Text style={{ color: "#f3b5c2", fontSize: "10px", fontWeight: 700, letterSpacing: "2.4px", margin: "9px 0 0" }}>INNOVATE · CREATE · ELEVATE</Text>
            <Hr style={{ borderColor: "rgba(255,255,255,0.2)", margin: "24px 0 16px" }} />
            <Text style={{ color: "#ffffff", fontSize: "14px", lineHeight: "22px", margin: 0, opacity: "0.86" }}>A little update from our team to yours.</Text>
          </Section>
          <Section style={{ backgroundColor: "#ffffff", border: `1px solid ${theme.border}`, borderRadius: "24px", marginTop: "16px", padding: "36px" }}>
            {design.blocks.map((block) => (
              <Section key={block.id} style={{ textAlign: block.align }}>
                {block.type === "heading" ? <Heading as="h1" style={{ color: theme.foreground, fontFamily: font, fontSize: "29px", fontWeight: 800, letterSpacing: "-0.8px", lineHeight: "38px", margin: "0 0 22px" }}>{fillEmailText(block.text, data)}</Heading>
                  : block.type === "text" ? <Text style={{ color: theme.muted, fontFamily: font, fontSize: "15px", lineHeight: "27px", margin: "0 0 22px", whiteSpace: "pre-line" }}>{fillEmailText(block.text, data)}</Text>
                  : block.type === "image" && block.url ? <Img src={block.url} alt={block.text} width="560" style={{ borderRadius: "16px", maxWidth: "100%", height: "auto", margin: "0 0 24px" }} />
                  : block.type === "button" && block.url ? <Button href={block.url} style={{ backgroundColor: theme.primary, borderRadius: "12px", color: "#ffffff", fontFamily: font, fontSize: "14px", fontWeight: 700, margin: "4px 0 18px", padding: "15px 24px", textDecoration: "none" }}>{fillEmailText(block.text, data)}</Button>
                  : block.type === "divider" ? <Hr style={{ borderColor: theme.border, margin: "26px 0" }} /> : null}
              </Section>
            ))}
            <Section style={{ backgroundColor: "#fff7f9", borderLeft: `4px solid ${theme.primary}`, borderRadius: "0 14px 14px 0", marginTop: "12px", padding: "18px 20px" }}>
              <Text style={{ color: theme.foreground, fontSize: "14px", fontWeight: 700, margin: "0 0 4px" }}>Here whenever you're ready.</Text>
              <Text style={{ color: theme.muted, fontSize: "13px", margin: 0 }}>The MetaEdge Creatives team</Text>
            </Section>
          </Section>
          <Section style={{ padding: "26px 20px 8px", textAlign: "center" }}>
            <Text style={{ color: "#6d1a2d", fontSize: "13px", fontWeight: 800, margin: "0 0 7px" }}>MetaEdge Creatives</Text>
            <Text style={{ color: "#94878c", fontSize: "11px", lineHeight: "18px", margin: 0 }}>Web · Software · CRM · AI · Digital growth</Text>
            <Hr style={{ borderColor: "#f0e5e8", margin: "18px auto", width: "56px" }} />
            <Text style={{ color: "#94878c", fontSize: "11px", lineHeight: "18px", margin: 0 }}>You received this email because of your interaction with MetaEdge Creatives.</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export const businessTemplates = Object.fromEntries(emailKinds.map((kind) => [kind, {
  displayName: emailNames[kind],
  subject: (data: Record<string, unknown>) => fillEmailText((data["design"] as EmailDesign | undefined)?.subject ?? defaultEmailDesign(kind).subject, data),
  component: (data: Record<string, unknown>) => <BusinessEmail design={(data["design"] as EmailDesign | undefined) ?? defaultEmailDesign(kind as EmailKind)} data={data} />,
  previewData: { name: "Jordan", email: "jordan@example.com", position: "Designer", message: "I would like to discuss a new project.", code: "123456", status: "shortlisted", update: "We would like to invite you to an interview.", interview_date: "Sunday, December 20, 2026", interview_time: "02:00 PM PKT", interview_location: "https://meet.google.com/example", interview_message: "Please bring a copy of your resume." },
}]));
