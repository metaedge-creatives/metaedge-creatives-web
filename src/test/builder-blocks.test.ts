import { describe, expect, it } from "vitest";
import { moveItem, videoEmbed, newBlock, insertBlock, moveBlock, removeBlock, duplicateBlock, findBlock, treeCss, sanitizeHtml, miniMarkdown, type Block } from "@/lib/builder-blocks";
import { dailySeries, trend } from "@/lib/dashboard-stats";

const box = (id: string, children: Block[] = []): Block => ({ id, type: "container", props: { columns: "2" }, children });
const w = (id: string): Block => ({ id, type: "heading", props: { text: id } });
const ids = (t: Block[]): string[] => t.flatMap((b) => [b.id, ...(b.children ? ids(b.children) : [])]);

describe("page builder", () => {
  it("moves a block to a new position", () => {
    expect(moveItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
  });
  it("turns YouTube links into embeds", () => {
    expect(videoEmbed("https://youtu.be/dQw4w9WgXcQ")).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ");
    expect(videoEmbed("not a video")).toBeNull();
  });
  it("new blocks get their default content; containers start empty", () => {
    expect(newBlock("hero").props["buttonText"]).toBe("Get Started");
    expect(newBlock("container").children).toEqual([]);
  });
  it("drops a widget inside a container", () => {
    const t = insertBlock([box("c")], "c", 0, w("h"));
    expect(findBlock(t, "c")!.children!.map((b) => b.id)).toEqual(["h"]);
  });
  it("moves a widget from the page into a container and back", () => {
    const t = moveBlock([w("a"), box("c", [w("b")])], "a", "c", 1);
    expect(ids(t)).toEqual(["c", "b", "a"]);
    expect(ids(moveBlock(t, "a", null, 0))).toEqual(["a", "c", "b"]);
  });
  it("moving down within the same list lands after the next item", () => {
    expect(ids(moveBlock([w("a"), w("b"), w("c")], "a", null, 2))).toEqual(["b", "a", "c"]);
  });
  it("refuses to move a container into itself", () => {
    const t = [box("c", [box("inner")])];
    expect(moveBlock(t, "c", "inner", 0)).toBe(t);
  });
  it("duplicates a container with new ids for every child", () => {
    const { tree, newId } = duplicateBlock([box("c", [w("x")])], "c");
    expect(tree).toHaveLength(2);
    expect(newId).not.toBe("c");
    expect(tree[1]!.children![0]!.id).not.toBe("x");
  });
  it("removes nested blocks", () => {
    expect(ids(removeBlock([box("c", [w("x"), w("y")])], "x"))).toEqual(["c", "y"]);
  });
  it("applies tablet and mobile overrides only at their screen sizes", () => {
    const css = treeCss([{ id: "h", type: "heading", props: {}, style: { fontSize: "48", fontSize_mobile: "28", hideTablet: "yes" } }]);
    expect(css).toContain(".b-h{font-size:48px}");
    expect(css).toMatch(/@container bpage \(max-width:767px\)\{\.b-h\{font-size:28px\}\}/);
    expect(css).toContain("display:none");
  });
  it("strips scripts and event handlers from custom HTML", () => {
    const out = sanitizeHtml('<p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>');
    expect(out).not.toMatch(/script|onclick|javascript:/i);
    expect(out).toContain("<p>Hi</p>");
  });
  it("escapes HTML in the text widget", () => {
    expect(miniMarkdown("<b>x</b> **bold**")).toBe("<p>&lt;b&gt;x&lt;/b&gt; <strong>bold</strong></p>");
  });
});

describe("dashboard stats", () => {
  const now = new Date(2026, 11, 4, 12);
  it("counts chats per day for the chosen range", () => {
    const s = dailySeries([new Date(2026, 11, 4, 9).toISOString(), new Date(2026, 11, 4, 10).toISOString(), new Date(2026, 11, 2).toISOString(), new Date(2026, 10, 1).toISOString()], 7, now);
    expect(s).toHaveLength(7);
    expect(s[6]!.count).toBe(2);
    expect(s[4]!.count).toBe(1);
    expect(s.reduce((n, x) => n + x.count, 0)).toBe(3);
  });
  it("trend compares the second half with the first half", () => {
    expect(trend([{ count: 2 }, { count: 2 }, { count: 3 }, { count: 3 }])).toBe(50);
    expect(trend([{ count: 0 }, { count: 4 }])).toBeNull();
  });
});
