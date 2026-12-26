import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "@/features/auth/schemas";

describe("signInSchema", () => {
  it("accepts an email and password", () => {
    expect(signInSchema.safeParse({ email: "a@example.com", password: "x" }).success).toBe(true);
  });

  it("rejects a bad email", () => {
    const result = signInSchema.safeParse({ email: "not-an-email", password: "x" });
    expect(result.success).toBe(false);
  });

  it("rejects a missing password", () => {
    const result = signInSchema.safeParse({ email: "a@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("signUpSchema", () => {
  it("requires at least 8 characters", () => {
    expect(signUpSchema.safeParse({ email: "a@example.com", password: "short" }).success).toBe(false);
    expect(signUpSchema.safeParse({ email: "a@example.com", password: "long-enough" }).success).toBe(true);
  });
});
