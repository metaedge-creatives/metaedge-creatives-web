import { describe, expect, it } from "vitest";
import { applySettingChange, crmEventSchema, readSettingRecords, validateTableData } from "@/lib/crm-content";
import { defaultWebsiteConfig } from "@/lib/website-config";

const id = () => "new-id";

describe("CRM content changes", () => {
  it("maps the CRM's cover_image_url onto the blog featured image", () => {
    const r = validateTableData("blog_posts", { title: "New", slug: "new-article", cover_image_url: "https://x.com/c.jpg", tags: ["news"] }, true);
    expect(r).toEqual({ ok: true, value: { title: "New", slug: "new-article", cover_image: "https://x.com/c.jpg", tags: ["news"] } });
  });
  it("requires title and slug only when creating a post", () => {
    expect(validateTableData("blog_posts", { excerpt: "x" }, true).ok).toBe(false);
    expect(validateTableData("blog_posts", { excerpt: "x" }, false).ok).toBe(true);
  });
  it("rejects unsafe links and images", () => {
    expect(validateTableData("products", { buy_url: "javascript:alert(1)" }, false).ok).toBe(false);
    expect(validateTableData("portfolio_projects", { image_url: "http://insecure.com/a.png" }, false).ok).toBe(false);
  });
  it("patches the header without erasing omitted fields", () => {
    const { config } = applySettingChange(defaultWebsiteConfig, "header", "upsert", "header", { buttonText: "Book a call" }, id);
    expect(config.header).toEqual({ ...defaultWebsiteConfig.header, buttonText: "Book a call" });
  });
  it("replaces page text by page path and element, then removes it on delete", () => {
    const set = applySettingChange(defaultWebsiteConfig, "site_text", "upsert", "/about::h1", { text: "Hello" }, id);
    expect(set.recordId).toBe("/about::h1");
    expect(readSettingRecords(set.config).site_text).toEqual([{ id: "/about::h1", path: "/about", selector: "h1", text: "Hello" }]);
    const gone = applySettingChange(set.config, "site_text", "delete", "/about::h1", {}, id);
    expect(gone.config.pageEdits["/about"]).toEqual([]);
  });
  it("adds library images and saves menus by key", () => {
    const img = applySettingChange(defaultWebsiteConfig, "site_images", "upsert", null, { name: "Logo", url: "https://x.com/l.png" }, id);
    expect(img.recordId).toBe("media:new-id");
    const menu = applySettingChange(img.config, "menus", "upsert", "header", { items: [{ name: "Blog", href: "/blog" }] }, id);
    expect(menu.config.menus.header).toEqual([{ id: "new-id", name: "Blog", href: "/blog", visible: true }]);
    expect(() => applySettingChange(defaultWebsiteConfig, "menus", "upsert", "sidebar", { items: [] }, id)).toThrow("invalid_fields");
  });
  it("accepts a test event without a collection", () => {
    expect(crmEventSchema.safeParse({ event_id: "e1", action: "test", collection: null, record_id: null, data: {} }).success).toBe(true);
  });
});
