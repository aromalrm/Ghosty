import type { Metadata } from "next";
import { usageToday } from "@/lib/ai/usage";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { getCurrentUser } from "@/lib/auth/current-user";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { CloseIcon } from "@/components/brand/icons";
import { buttonVariants } from "@/components/ui/button";
import { deleteMemory, deleteSourcePost, updateBackground } from "@/features/brain/actions";
import { MemoryForm } from "@/features/brain/components/memory-form";
import { VoiceReviewForm } from "@/features/brain/components/voice-review-form";
import { WriteVoiceButton } from "@/features/brain/components/write-voice-button";
import { getMyMemories } from "@/features/brain/queries";
import { updateMyVoiceProfile, writeMyVoiceProfile } from "@/features/brain/voice-actions";
import { getMyVoiceProfile } from "@/features/brain/voice-queries";
import { TextStepForm } from "@/features/onboarding/components/text-step-form";
import { countMySourcePosts, getMyProfile, getMySourcePosts } from "@/features/onboarding/queries";
import { MIN_POSTS_FOR_VOICE } from "@/features/onboarding/schemas";

export const metadata: Metadata = { title: "Brain" };

// Everything the head of content knows about you, in one place to view, edit and delete.
export default function BrainPage() {
  return (
    <AppPage title="Brain">
      <p className="-mt-2 text-[17px] leading-[1.4] text-app-muted">
        What I know about you. I read all of this before I write. Everything is optional, and you can change any of it.
      </p>
      <Section title="About you">
        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <Background />
        </Suspense>
      </Section>
      <Section title="Your voice" description="How you sound: a short summary, rules I follow, and lines that do and don't sound like you.">
        <Suspense fallback={<SectionSkeleton rows={3} />}>
          <Voice />
        </Suspense>
      </Section>
      <Section title="Memories" description="Facts to keep in mind: news, numbers, people, things not to mention yet.">
        <MemoryForm />
        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <Memories />
        </Suspense>
      </Section>
      <Section title="Your past posts" description="I learn your voice from these. I never post them again.">
        <Suspense fallback={<SectionSkeleton rows={3} />}>
          <Posts />
        </Suspense>
      </Section>
      <Section title="Today's limits" description="These reset over 24 hours, so a busy day never locks you out for long.">
        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <Limits />
        </Suspense>
      </Section>
    </AppPage>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-app-line pt-6">
      <h2 className="text-[21px] font-semibold">{title}</h2>
      {description ? <p className="-mt-1 text-[15px] leading-[1.4] text-app-muted">{description}</p> : null}
      {children}
    </section>
  );
}

// Everything here is optional. Onboarding only asks what you do; the rest helps me write better.
async function Background() {
  const profile = await getMyProfile();
  return (
    <TextStepForm
      action={updateBackground}
      submitLabel="Save"
      fields={[
        { name: "role", label: "What you do", defaultValue: profile.role ?? "", maxLength: 300 },
        {
          name: "audience",
          label: "Who you write for",
          placeholder: "Founders hiring their first designer",
          defaultValue: profile.audience ?? "",
          maxLength: 300,
        },
        {
          name: "goals",
          label: "What your posts should do",
          placeholder: "Win two new clients a month",
          defaultValue: profile.goals ?? "",
          multiline: true,
          maxLength: 500,
        },
        {
          name: "off_limits_topics",
          label: "Topics to stay away from",
          hint: "Clients by name, politics, anything personal. I never write about these.",
          defaultValue: profile.off_limits_topics,
          multiline: true,
          maxLength: 500,
        },
      ]}
    />
  );
}

async function Voice() {
  const [voice, postCount] = await Promise.all([getMyVoiceProfile(), countMySourcePosts()]);
  const canLearn = postCount >= MIN_POSTS_FOR_VOICE && Boolean(process.env.ANTHROPIC_API_KEY);

  if (!voice) {
    return (
      <>
        <p className="text-[15px] leading-[1.4] text-app-muted">
          {canLearn
            ? "I can learn how you write from your past posts, or you can describe it yourself below."
            : `Describe how you write in a few lines, or add ${MIN_POSTS_FOR_VOICE} or more past posts below and I'll learn it from them.`}
        </p>
        {canLearn ? <WriteVoiceButton action={writeMyVoiceProfile} label="Learn my voice from my posts" /> : null}
        <VoiceReviewForm
          action={updateMyVoiceProfile}
          submitLabel="Save my voice"
          summary=""
          rules={[{ text: "", evidence: null }]}
          doExamples={[]}
          dontExamples={[]}
        />
      </>
    );
  }
  return (
    <>
      <VoiceReviewForm
        key={voice.version}
        action={updateMyVoiceProfile}
        submitLabel="Save my voice"
        summary={voice.summary}
        rules={voice.rules}
        doExamples={voice.do_examples}
        dontExamples={voice.dont_examples}
      />
      {canLearn ? (
        <WriteVoiceButton
          action={writeMyVoiceProfile}
          label="Write it again from my posts"
          variant="quiet"
          confirmText="This replaces your voice, including any changes you made by hand."
        />
      ) : null}
    </>
  );
}

async function Memories() {
  const memories = await getMyMemories();
  if (memories.length === 0) return <p className="text-[15px] text-app-muted">No memories yet.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {memories.map((memory) => (
        <li key={memory.id} className="flex items-start gap-2 rounded-2xl bg-app-card py-2 pr-2 pl-4">
          <p className="flex-1 py-1.5 text-[15px] leading-[1.4] whitespace-pre-wrap">{memory.content}</p>
          <DeleteButton action={deleteMemory} id={memory.id} label="Forget this memory" />
        </li>
      ))}
    </ul>
  );
}

async function Posts() {
  const posts = await getMySourcePosts();
  return (
    <>
      {posts.length < MIN_POSTS_FOR_VOICE ? (
        <p className="text-[15px] text-app-muted">
          {posts.length === 0
            ? `None yet. Add ${MIN_POSTS_FOR_VOICE} or more and I'll learn your voice from them.`
            : `I learn your voice from ${MIN_POSTS_FOR_VOICE} or more posts. You have ${posts.length}.`}
        </p>
      ) : null}
      <ul className="flex flex-col gap-2">
        {posts.map((post) => (
          <li key={post.id} className="flex items-start gap-2 rounded-2xl bg-app-card py-2 pr-2 pl-4">
            <p className="line-clamp-4 flex-1 py-1.5 text-[15px] leading-[1.4] whitespace-pre-wrap">{post.content}</p>
            <DeleteButton action={deleteSourcePost} id={post.id} label="Delete this post" />
          </li>
        ))}
      </ul>
      <Link href="/onboarding/posts" className={buttonVariants({ variant: "quiet", size: "sm", className: "self-start" })}>
        {posts.length === 0 ? "Add past posts" : "Add or replace posts"}
      </Link>
    </>
  );
}

function DeleteButton({ action, id, label }: { action: (formData: FormData) => Promise<void>; id: string; label: string }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        aria-label={label}
        className="grid size-9 place-items-center rounded-full text-app-muted hover:bg-app-raised hover:text-white"
      >
        <CloseIcon size={16} />
      </button>
    </form>
  );
}

async function Limits() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const rows = await usageToday(supabase, user.id);
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((row) => {
        const share = Math.min(100, Math.round((row.used / row.limit) * 100));
        return (
          <li key={row.kind} className="flex flex-col gap-2 rounded-2xl bg-app-card p-4">
            <div className="flex items-baseline justify-between gap-3 text-[15px]">
              <span>{row.label}</span>
              <span className="text-app-muted">
                {row.used} of {row.limit}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-app-raised" aria-hidden>
              <div className={`h-full rounded-full ${share >= 90 ? "bg-destructive" : "bg-content"}`} style={{ width: `${share}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
