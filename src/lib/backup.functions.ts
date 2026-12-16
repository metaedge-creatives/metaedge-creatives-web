import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const backupTables = [
  "admin_emails",
  "blog_posts",
  "builder_page_revisions",
  "builder_pages",
  "careers",
  "chat_conversations",
  "chat_messages",
  "crm_content_events",
  "faqs",
  "job_applications",
  "application_updates",
  "portfolio_projects",
  "products",
  "profiles",
  "site_settings",
  "user_roles",
  "website_submissions",
  "admin_notifications",
  "email_delivery_logs",
] as const;

type BackupTable = typeof backupTables[number];
type BackupFile = { path: string; name: string; type: string; contentBase64: string };
type BackupPayload = {
  version: 1;
  exportedAt: string;
  tables: Partial<Record<BackupTable, Record<string, any>[]>>;
  files: BackupFile[];
};

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

function conflictTarget(table: BackupTable) {
  if (table === "site_settings") return "key";
  if (table === "admin_emails") return "email";
  if (table === "user_roles") return "user_id,role";
  if (table === "crm_content_events") return "event_id";
  return "id";
}

export function parseBackup(input: unknown): BackupPayload {
  if (!input || typeof input !== "object") throw new Error("Choose a valid MetaEdge backup file");
  const candidate = input as Partial<BackupPayload>;
  if (candidate.version !== 1 || !candidate.tables || typeof candidate.tables !== "object" || !Array.isArray(candidate.files)) {
    throw new Error("This is not a supported MetaEdge backup file");
  }
  for (const [table, rows] of Object.entries(candidate.tables)) {
    if (!backupTables.includes(table as BackupTable) || !Array.isArray(rows)) throw new Error(`Unsupported backup table: ${table}`);
    if (rows.length > 100_000) throw new Error(`Too many rows in ${table}`);
  }
  if (candidate.files.length > 2_000) throw new Error("This backup contains too many files");
  for (const file of candidate.files) {
    if (!file || typeof file.path !== "string" || !file.path.startsWith("applications/") || file.path.includes("..") || typeof file.contentBase64 !== "string") {
      throw new Error("The backup contains an invalid resume file");
    }
    if (file.contentBase64.length > 14_000_000) throw new Error(`${file.name || "A resume"} is too large to restore`);
  }
  return candidate as BackupPayload;
}

export const exportWebsiteBackup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const tables: BackupPayload["tables"] = {};
    for (const table of backupTables) {
      const rows: Record<string, any>[] = [];
      for (let from = 0; ; from += 1_000) {
        const { data, error } = await db.from(table).select("*").range(from, from + 999);
        if (error) throw new Error(`Could not export ${table}: ${error.message}`);
        rows.push(...(data || []));
        if (!data || data.length < 1_000) break;
      }
      tables[table] = rows;
    }

    const files: BackupFile[] = [];
    const { data: storedFiles, error: listError } = await supabaseAdmin.storage.from("resumes").list("applications", { limit: 1_000, sortBy: { column: "name", order: "asc" } });
    if (listError) throw listError;
    for (const file of storedFiles || []) {
      if (!file.name || file.name === ".emptyFolderPlaceholder") continue;
      const path = `applications/${file.name}`;
      const { data: blob, error } = await supabaseAdmin.storage.from("resumes").download(path);
      if (error) throw new Error(`Could not export resume ${file.name}`);
      files.push({
        path,
        name: file.name,
        type: file.metadata?.mimetype || "application/octet-stream",
        contentBase64: Buffer.from(await blob.arrayBuffer()).toString("base64"),
      });
    }
    return { version: 1 as const, exportedAt: new Date().toISOString(), tables, files };
  });

export const importWebsiteBackup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(parseBackup)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const restoredTables: Record<string, number> = {};
    for (const table of backupTables) {
      const rows = data.tables[table] || [];
      for (let index = 0; index < rows.length; index += 200) {
        const chunk = rows.slice(index, index + 200);
        const { error } = await db.from(table).upsert(chunk, { onConflict: conflictTarget(table) });
        if (error) throw new Error(`Could not restore ${table}: ${error.message}`);
      }
      restoredTables[table] = rows.length;
    }

    let restoredFiles = 0;
    for (const file of data.files) {
      const bytes = Buffer.from(file.contentBase64, "base64");
      if (bytes.byteLength === 0 || bytes.byteLength > 10 * 1024 * 1024) throw new Error(`Invalid resume size: ${file.name}`);
      const { error } = await supabaseAdmin.storage.from("resumes").upload(file.path, bytes, { contentType: file.type, upsert: true });
      if (error) throw new Error(`Could not restore resume ${file.name}: ${error.message}`);
      restoredFiles += 1;
    }
    return { ok: true, restoredTables, restoredFiles };
  });
