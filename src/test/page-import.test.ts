import { describe, it, expect } from "vitest";
import { importPageBlocks, pageDraftSlug, parseLayoutImport } from "@/lib/page-import";
import { findBlock, newBlock } from "@/lib/builder-blocks";
import { mergeWebsiteConfig } from "@/lib/website-config";
const flatten = (
  blocks: ReturnType<typeof importPageBlocks>,
): ReturnType<typeof importPageBlocks> => blocks.flatMap((b) => [b, ...flatten(b.children ?? [])]);
describe("Unified existing-page editing", () => {
  it("keeps a stable private draft address for each original page", () => {
    expect(pageDraftSlug("/")).toBe(pageDraftSlug("/"));
    expect(pageDraftSlug("/")).not.toBe(pageDraftSlug("/home"));
    expect(pageDraftSlug("/about/testimonials")).not.toBe(pageDraftSlug("/about-testimonials"));
    expect(pageDraftSlug("/faqs").startsWith("site-")).toBe(true);
  });
  it("imports headings, image alternatives and button destinations as editable widgets", () => {
    const root = document.createElement("main");
    root.innerHTML =
      '<section><h1>MetaEdge</h1><p>Our services</p><img src="/logo.png" alt="MetaEdge logo"><a href="/contact">Contact</a></section>';
    const blocks = flatten(importPageBlocks(root));
    expect(blocks.find((b) => b.type === "heading")?.props["text"]).toBe("MetaEdge");
    expect(blocks.find((b) => b.type === "image")?.props["alt"]).toBe("MetaEdge logo");
    expect(blocks.find((b) => b.type === "button")?.props["link"]).toBe("/contact");
  });
  it("never imports script or hidden content", () => {
    const root = document.createElement("main");
    root.innerHTML =
      "<section><script>alert(1)</script><p hidden>Hidden</p><h2>Visible</h2></section>";
    const blocks = flatten(importPageBlocks(root));
    expect(blocks.some((b) => Object.values(b.props).includes("alert(1)"))).toBe(false);
    expect(blocks.some((b) => b.props["text"] === "Hidden")).toBe(false);
    expect(blocks.some((b) => b.props["text"] === "Visible")).toBe(true);
  });
  it("imports reusable layouts with fresh IDs and retains nested content", () => {
    const box = newBlock("container");
    const heading = newBlock("heading");
    heading.props["text"] = "Reusable heading";
    box.children = [heading];
    const layout = parseLayoutImport(
      JSON.stringify({ title: "Reusable", blocks: [box], settings: { gap: "24" } }),
    );
    expect(layout.blocks[0]?.id).not.toBe(box.id);
    expect(findBlock(layout.blocks, heading.id)).toBeNull();
    expect(layout.blocks[0]?.children?.[0]?.props["text"]).toBe("Reusable heading");
    expect(layout.settings.gap).toBe("24");
  });
  it("rejects files with unregistered widgets", () => {
    expect(() =>
      parseLayoutImport(
        JSON.stringify({ title: "Bad", blocks: [{ id: "x", type: "toString", props: {} }] }),
      ),
    ).toThrow();
  });
  it("does not create a public page override before a layout has been published", () => {
    const config = mergeWebsiteConfig();
    expect(config.pageLayouts["/faqs"]).toBeUndefined();
    const blocks = [newBlock("heading")];
    const saved = mergeWebsiteConfig({
      pageLayouts: { "/faqs": { title: "FAQs", blocks, settings: {} } },
    });
    expect(saved.pageLayouts["/faqs"]?.blocks).toEqual(blocks);
    expect(saved.pageLayouts["/about"]).toBeUndefined();
  });
});
