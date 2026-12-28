import { describe, expect, it } from "vitest";
import { isAppRoute, isAuthRoute } from "@/lib/routes";

describe("route groups", () => {
  it("treats /chat and its children as signed-in routes", () => {
    expect(isAppRoute("/chat")).toBe(true);
    expect(isAppRoute("/chat/123")).toBe(true);
  });

  it("treats onboarding as a signed-in route", () => {
    expect(isAppRoute("/onboarding")).toBe(true);
    expect(isAppRoute("/onboarding/posts")).toBe(true);
  });

  it("protects the drafts, calendar, results and Brain screens", () => {
    expect(isAppRoute("/drafts")).toBe(true);
    expect(isAppRoute("/drafts/123")).toBe(true);
    expect(isAppRoute("/brain")).toBe(true);
    expect(isAppRoute("/accounts")).toBe(true);
    expect(isAppRoute("/calendar")).toBe(true);
    expect(isAppRoute("/results")).toBe(true);
  });

  it("does not match routes that only share a prefix", () => {
    expect(isAppRoute("/chatter")).toBe(false);
    expect(isAuthRoute("/sign-instead")).toBe(false);
  });

  it("treats sign-in and sign-up as signed-out routes", () => {
    expect(isAuthRoute("/sign-in")).toBe(true);
    expect(isAuthRoute("/sign-up")).toBe(true);
    expect(isAuthRoute("/")).toBe(false);
  });

  it("leaves the legal pages public", () => {
    expect(isAppRoute("/privacy")).toBe(false);
    expect(isAppRoute("/terms")).toBe(false);
  });
});
