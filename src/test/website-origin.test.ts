import { describe, expect, it } from "vitest";
import { websiteOrigin } from "@/lib/website-origin";

describe("search discovery on self-hosted websites", () => {
  it("uses the deployed domain rather than the previous Lovable address", () => {
    expect(websiteOrigin("https://metaedgecreatives.com/sitemap.xml")).toBe("https://metaedgecreatives.com");
  });
  it("keeps the scheme and port of a Coolify test address", () => {
    expect(websiteOrigin("http://deployment.test:3000/robots.txt")).toBe("http://deployment.test:3000");
  });
});