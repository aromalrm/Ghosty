import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalSection, LegalTitle } from "@/features/landing/components/legal";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Terms" };

// Beta terms in plain words. Have them reviewed before a public launch.
export default function TermsPage() {
  return (
    <article>
      <LegalTitle title="Terms" updated="26 December 2026" />
      <LegalSection title="The beta">
        <p>
          {APP_NAME} is in an invite-only beta. Features may change or stop working, and we may limit how much you can use each day. We&apos;ll
          give you notice before closing the beta.
        </p>
      </LegalSection>
      <LegalSection title="Your content">
        <p>
          You own what you write and what {APP_NAME} drafts for you. You give us permission to store and process it only to run the
          service for you, as described in the{" "}
          <Link href="/privacy" className="underline">
            privacy page
          </Link>
          .
        </p>
      </LegalSection>
      <LegalSection title="You approve every post">
        <p>
          {APP_NAME} never posts on its own. A post goes out only after you approve that exact version, and you&apos;re responsible for what
          you approve. AI drafts can be wrong: check facts, numbers and names before you approve.
        </p>
        <p>Your use of LinkedIn and X must also follow their own rules.</p>
      </LegalSection>
      <LegalSection title="Fair use">
        <p>
          Don&apos;t use {APP_NAME} to post spam, to mislead people, to pretend to be someone else, or to break the law. We may suspend
          accounts that do.
        </p>
      </LegalSection>
      <LegalSection title="No guarantees">
        <p>
          The service is provided as it is. We can&apos;t promise that it is always available, that a post goes out at an exact minute, or
          that drafts will get results. To the extent the law allows, we aren&apos;t liable for indirect losses from using it.
        </p>
      </LegalSection>
      <LegalSection title="Leaving">
        <p>
          You can stop at any time. To delete your account, write to <ContactLine />.
        </p>
      </LegalSection>
    </article>
  );
}
