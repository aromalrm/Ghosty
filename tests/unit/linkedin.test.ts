import { describe, expect, it } from "vitest";
import { escapeLittleText } from "@/lib/social/linkedin";

describe("LinkedIn little text", () => {
  it("escapes characters LinkedIn reads as markup", () => {
    expect(escapeLittleText("Paid in 9 days (not 14) @ 30% off [beta] #tips")).toBe(
      "Paid in 9 days \\(not 14\\) \\@ 30% off \\[beta\\] \\#tips",
    );
    expect(escapeLittleText("a\\b_c*d~e|f{g}h<i>")).toBe("a\\\\b\\_c\\*d\\~e\\|f\\{g\\}h\\<i\\>");
    expect(escapeLittleText("Plain words, no markup.")).toBe("Plain words, no markup.");
  });
});
