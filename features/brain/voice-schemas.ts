import { z } from "zod";

// A voice rule as stored in voice_profiles.rules. `evidence` is the quote from the user's
// posts that the rule came from; rules the user adds have none.
export const voiceRuleSchema = z.object({
  text: z.string(),
  evidence: z.string().nullable(),
});

export const storedRulesSchema = z.array(voiceRuleSchema);

export type VoiceRule = z.infer<typeof voiceRuleSchema>;

const line = (max: number) => z.string({ error: "Write each line as text." }).trim().max(max, `Keep each line under ${max} characters.`);

// Drops blank lines, so an emptied box simply removes that line.
const lines = (max: number, maxCount: number) =>
  z
    .array(line(max))
    .transform((items) => items.filter((item) => item.length > 0))
    .pipe(z.array(z.string()).max(maxCount, `Keep it to ${maxCount} lines.`));

// What the review form sends back. Rules and their evidence arrive as two lists in the
// same order, because a form can't send objects.
export const voiceEditSchema = z
  .object({
    summary: z
      .string({ error: "Describe your voice in a sentence or two." })
      .trim()
      .min(1, "Describe your voice in a sentence or two.")
      .max(2000, "Keep the description under 2000 characters."),
    ruleTexts: z.array(line(300)),
    ruleEvidence: z.array(z.string().max(300)),
    doExamples: lines(300, 10),
    dontExamples: lines(300, 10),
  })
  .transform(({ ruleTexts, ruleEvidence, ...rest }) => ({
    ...rest,
    rules: ruleTexts
      .map((text, index) => ({ text, evidence: ruleEvidence[index]?.trim() || null }))
      .filter((rule) => rule.text.length > 0),
  }))
  .refine((value) => value.rules.length > 0, "Keep at least one rule.")
  .refine((value) => value.rules.length <= 15, "Keep it to 15 rules.");

export type VoiceFormState = { error?: string; saved?: boolean };
