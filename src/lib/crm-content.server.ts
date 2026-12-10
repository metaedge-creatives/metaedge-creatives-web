// Applies CRM content changes with the privileged client. Only call after verifyCrmCaller.
import { mergeWebsiteConfig } from "./website-config";
import {
  ContentError, applySettingChange, readSettingRecords, settingCollections, tableCollections, validateTableData,
  type CrmEvent, type TableCollection,
} from "./crm-content";

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
type Db = Awaited<ReturnType<typeof db>>;
// The content tables share one generic code path; the per-table schemas in crm-content.ts do the typing.
type LooseTable = {
  select: (c: string) => { order: (c: string, o: { ascending: boolean }) => Promise<{ data: Record<string, unknown>[] | null; error: unknown }> };
  insert: (v: Record<string, unknown>) => { select: (c: string) => { single: () => Promise<{ data: { id: string } | null; error: { code?: string } | null }> } };
  update: (v: Record<string, unknown>) => { eq: (c: string, v: string) => { select: (c: string) => Promise<{ data: { id: string }[] | null; error: { code?: string } | null }> } };
  delete: () => { eq: (c: string, v: string) => Promise<{ error: unknown }> };
};
const table = (client: Db, name: TableCollection) => client.from(name) as unknown as LooseTable;

async function loadConfig(client: Db) {
  const { data, error } = await client.from("site_settings").select("value").eq("key", "website_editor").maybeSingle();
  if (error) throw new ContentError("read_failed", 500);
  return mergeWebsiteConfig(data?.value as never);
}

export async function readAllContent() {
  const client = await db();
  const config = await loadConfig(client);
  const tables = await Promise.all(
    tableCollections.map(async (name) => {
      const { data, error } = await table(client, name).select("*").order("created_at", { ascending: false });
      if (error) throw new ContentError("read_failed", 500);
      return [name, data ?? []] as const;
    }),
  );
  return { ...readSettingRecords(config), ...Object.fromEntries(tables) };
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function applyTable(client: Db, ev: CrmEvent, name: TableCollection) {
  if (ev.record_id && !uuid.test(ev.record_id)) throw new ContentError("invalid_fields", 400, [{ path: "record_id", message: "Must be a record id" }]);
  if (ev.action === "delete") {
    if (!ev.record_id) throw new ContentError("invalid_fields", 400, [{ path: "record_id", message: "Required" }]);
    const { error } = await table(client, name).delete().eq("id", ev.record_id);
    if (error) throw new ContentError("save_failed", 500);
    return { status: 200, recordId: ev.record_id };
  }
  const v = validateTableData(name, ev.data, !ev.record_id);
  if (!v.ok) throw new ContentError("invalid_fields", 400, v.issues);
  const values = { ...v.value, ...(name === "blog_posts" ? { updated_at: new Date().toISOString() } : {}) };
  if (ev.record_id) {
    const { data, error } = await table(client, name).update(values).eq("id", ev.record_id).select("id");
    if (error) throw new ContentError(error.code === "23505" ? "slug_taken" : "save_failed", error.code === "23505" ? 409 : 500);
    if (!data?.length) throw new ContentError("record_not_found", 404);
    return { status: 200, recordId: ev.record_id };
  }
  const { data, error } = await table(client, name).insert(values).select("id").single();
  if (error || !data) throw new ContentError(error?.code === "23505" ? "slug_taken" : "save_failed", error?.code === "23505" ? 409 : 500);
  return { status: 201, recordId: data.id };
}

async function applySetting(client: Db, ev: CrmEvent, name: (typeof settingCollections)[number]) {
  const config = await loadConfig(client);
  const action = ev.action === "delete" ? "delete" : "upsert";
  const r = applySettingChange(config, name, action, ev.record_id, ev.data, () => crypto.randomUUID());
  const { error } = await client.from("site_settings").upsert(
    { key: "website_editor", enabled: true, value: JSON.parse(JSON.stringify(r.config)), updated_at: new Date().toISOString() },
    { onConflict: "key" },
  );
  if (error) throw new ContentError("save_failed", 500);
  return { status: ev.record_id || action === "delete" ? 200 : 201, recordId: r.recordId };
}

/** Applies one CRM event once. A repeated event_id returns the first result without re-applying it. */
export async function applyCrmEvent(ev: CrmEvent): Promise<{ status: number; body: Record<string, unknown> }> {
  const client = await db();
  const seen = await client.from("crm_content_events").select("status, result").eq("event_id", ev.event_id).maybeSingle();
  if (seen.error) return { status: 500, body: { ok: false, error: "receipt_failed" } };
  if (seen.data) return { status: seen.data.status, body: { ...(seen.data.result as Record<string, unknown>), duplicate: true } };

  let status = 200;
  let body: Record<string, unknown>;
  try {
    if (ev.action === "test") body = { ok: true, record_id: null, test: true };
    else {
      const c = ev.collection;
      if (!c) throw new ContentError("invalid_fields", 400, [{ path: "collection", message: "Required" }]);
      const r = (tableCollections as readonly string[]).includes(c)
        ? await applyTable(client, ev, c as TableCollection)
        : await applySetting(client, ev, c as (typeof settingCollections)[number]);
      status = r.status;
      body = { ok: true, record_id: r.recordId };
    }
  } catch (e) {
    if (!(e instanceof ContentError)) { console.error("CRM content event failed", e); return { status: 500, body: { ok: false, error: "save_failed" } }; }
    // Temporary failures are not recorded, so the CRM's retry can apply them later.
    if (e.status >= 500) return { status: e.status, body: { ok: false, error: e.code } };
    status = e.status;
    body = { ok: false, error: e.code, ...(e.issues ? { issues: e.issues } : {}) };
  }
  const receipt = await client.from("crm_content_events").insert({
    event_id: ev.event_id, action: ev.action, collection: ev.collection ?? null,
    record_id: typeof body["record_id"] === "string" ? body["record_id"] : (ev.record_id ?? null),
    status, result: JSON.parse(JSON.stringify(body)),
  });
  if (receipt.error && receipt.error.code !== "23505") console.error("CRM receipt not stored", receipt.error.message);
  return { status, body };
}
