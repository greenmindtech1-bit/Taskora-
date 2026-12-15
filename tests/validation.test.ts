import { describe, expect, it } from "vitest";
import { completionPercent, isStrongPassword, isValidEmail, passwordRules, plural } from "../src/lib/validation";

describe("isValidEmail", () => {
  it("accepts normal addresses", () => {
    expect(isValidEmail("user@greenmind.tech")).toBe(true);
    expect(isValidEmail("  a.b+c@example.co.uk ")).toBe(true);
  });
  it("rejects bad addresses", () => {
    for (const bad of ["", "plain", "a@b", "a@b.", "a b@c.com", "@c.com"]) expect(isValidEmail(bad)).toBe(false);
  });
});

describe("password rules", () => {
  it("accepts a password with 8+ characters, a letter and a number", () => {
    expect(isStrongPassword("abc12345")).toBe(true);
  });
  it("rejects weak passwords", () => {
    expect(isStrongPassword("short1")).toBe(false);
    expect(isStrongPassword("abcdefgh")).toBe(false);
    expect(isStrongPassword("12345678")).toBe(false);
    expect(isStrongPassword("")).toBe(false);
  });
  it("reports each rule separately for the sign-up checklist", () => {
    expect(passwordRules("abcdefgh").map((r) => r.ok)).toEqual([true, false, true]);
  });
});

describe("completionPercent", () => {
  it("handles empty, partial and full lists", () => {
    expect(completionPercent(0, 0)).toBe(0);
    expect(completionPercent(3, 5)).toBe(60);
    expect(completionPercent(1, 3)).toBe(33);
    expect(completionPercent(5, 5)).toBe(100);
  });
});

describe("plural", () => {
  it("only pluralises when the count is not 1", () => {
    expect(plural(1, "task")).toBe("1 task");
    expect(plural(0, "task")).toBe("0 tasks");
    expect(plural(3, "open task")).toBe("3 open tasks");
  });
});
