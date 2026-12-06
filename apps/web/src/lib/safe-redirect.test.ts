import { describe, expect, it } from "vitest";
import { safeRedirect } from "./safe-redirect";

describe("safeRedirect", () => {
  it("keeps relative paths", () => {
    expect(safeRedirect("/o/acme/members?x=1")).toBe("/o/acme/members?x=1");
  });

  it.each([null, "", "https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)"])(
    "falls back for %s",
    (value) => {
      expect(safeRedirect(value)).toBe("/dashboard");
    },
  );
});
