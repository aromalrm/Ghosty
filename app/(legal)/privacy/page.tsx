import type { Metadata } from "next";
import { ContactLine, LegalSection, LegalTitle } from "@/features/landing/components/legal";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Privacy" };

// Describes what the app actually stores and sends. Keep it in step with the code, and
// have it reviewed before a public launch.
export default function PrivacyPage() {
  return (
    <article>
      <LegalTitle title="Privacy" updated="26 December 2026" />
      <LegalSection title="The short version">
        <p>
          {APP_NAME} keeps what you give it so it can write posts in your voice. Nothing is posted without your approval. We don&apos;t
          sell your data, and we don&apos;t use it to train AI models.
        </p>
      </LegalSection>
      <LegalSection title="What we keep">
        <ul className="list-disc space-y-1 pl-6">
          <li>Your email address and sign-in details.</li>
          <li>Your answers about your role, audience, goals and off-limits topics, and your time zone.</li>
          <li>Past posts you paste or upload, your voice profile, and the memories you add.</li>
          <li>Your chats, drafts, every version of each draft, and your schedule.</li>
          <li>For connected LinkedIn or X accounts: the account name and id, and access tokens, stored encrypted.</li>
          <li>Numbers for your published posts, read from X or entered by you, and the weekly reviews written from them.</li>
          <li>A record of each AI call and paid API call (its type, size and cost), so we can set fair limits.</li>
        </ul>
      </LegalSection>
      <LegalSection title="Who else handles it">
        <ul className="list-disc space-y-1 pl-6">
          <li>Supabase stores the database and handles sign-in.</li>
          <li>Vercel runs the app.</li>
          <li>
            Anthropic runs the AI model. Your messages, Brain and posts are sent to it to write replies, drafts and reviews. Anthropic may
            keep API data for up to 30 days and doesn&apos;t train on it.
          </li>
          <li>LinkedIn and X receive the posts you approve, through their official APIs. We read your X post numbers the same way.</li>
        </ul>
        <p>We don&apos;t use analytics or advertising trackers, and we never scrape social networks.</p>
      </LegalSection>
      <LegalSection title="Your choices">
        <ul className="list-disc space-y-1 pl-6">
          <li>Edit or delete your background, voice, memories and past posts on the Brain page.</li>
          <li>Delete drafts that haven&apos;t been posted, and cancel anything scheduled.</li>
          <li>Disconnect LinkedIn or X at any time. Their tokens are deleted when you do.</li>
          <li>
            To get a copy of your data or delete your account and everything in it, write to <ContactLine />.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="Changes">
        <p>If this page changes in a way that matters, we&apos;ll tell you in the app before it takes effect.</p>
      </LegalSection>
    </article>
  );
}
