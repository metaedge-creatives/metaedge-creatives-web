import { describe, expect, it } from "vitest";
import { healthResponse } from "@/lib/health";

describe("production liveness probe", () => {
  it("answers GET without requiring database or email credentials", async () => {
    const response = healthResponse(new Request("http://localhost:3000/healthz"));
    expect(response?.status).toBe(200);
    expect(await response?.json()).toEqual({ status: "ok" });
    expect(response?.headers.get("cache-control")).toBe("no-store");
  });
  it("answers HEAD with no body", async () => {
    const response = healthResponse(new Request("http://localhost:3000/healthz", { method: "HEAD" }));
    expect(response?.status).toBe(200);
    expect(await response?.text()).toBe("");
  });
  it("rejects writes to the probe", () => {
    const response = healthResponse(new Request("http://localhost:3000/healthz", { method: "POST" }));
    expect(response?.status).toBe(405);
    expect(response?.headers.get("allow")).toBe("GET, HEAD");
  });
  it("leaves website and server function requests untouched", () => {
    for (const path of ["/", "/admin", "/_serverFn/example", "/healthz/other"]) {
      expect(healthResponse(new Request(`http://localhost:3000${path}`))).toBeUndefined();
    }
  });
});