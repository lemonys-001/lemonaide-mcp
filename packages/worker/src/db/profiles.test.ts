import { describe, expect, it } from "vitest";
import { shouldReplacePlaceholder } from "./profiles";

describe("shouldReplacePlaceholder", () => {
  it("replaces the trigger's user-<id> handle with a real name", () => {
    expect(shouldReplacePlaceholder("user-9bbfc49b", "ada-lovelace")).toBe(true);
  });

  it("leaves a chosen username alone", () => {
    expect(shouldReplacePlaceholder("ada-lovelace", "grace-hopper")).toBe(false);
    expect(shouldReplacePlaceholder("user-lovelace", "grace-hopper")).toBe(false);
  });

  it("ignores candidates too short to be a username", () => {
    expect(shouldReplacePlaceholder("user-9bbfc49b", "ab")).toBe(false);
  });
});
