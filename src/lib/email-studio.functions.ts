import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { emailDesignSchema, emailKinds, readEmailDesigns } from "./email-design";
export const loadEmailDesigns = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || !admin) throw new Error("Admin access required");
    const result = await context.supabase
      .from("site_settings")
      .select("value")
      .eq("key", "email_templates")
      .maybeSingle();
    if (result.error) throw new Error("Could not load email designs");
    return readEmailDesigns(result.data?.value);
  });
export const saveEmailDesign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ kind: z.enum(emailKinds), design: emailDesignSchema }))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Admin access required");
    const result = await context.supabase
      .from("site_settings")
      .select("value")
      .eq("key", "email_templates")
      .maybeSingle();
    if (result.error) throw new Error("Could not load email designs");
    const value = JSON.parse(
      JSON.stringify({ ...readEmailDesigns(result.data?.value), [data.kind]: data.design }),
    );
    const saved = await context.supabase
      .from("site_settings")
      .upsert({ key: "email_templates", enabled: true, value });
    if (saved.error) throw new Error("Could not save email design");
    return { saved: true };
  });

export const previewEmailDesign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(emailDesignSchema)
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Admin access required");
    const { render } = await import("@react-email/render");
    const { createElement } = await import("react");
    const { BusinessEmail } = await import("./email-templates/business");
    return {
      html: await render(
        createElement(BusinessEmail, {
          design: data,
          data: {
            name: "Jordan",
            email: "jordan@example.com",
            position: "Designer",
            message: "I would like to discuss a new project.",
          },
        }),
      ),
    };
  });
