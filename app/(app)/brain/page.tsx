import type { Metadata } from "next";
import { usageToday } from "@/lib/ai/usage";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { getCurrentUser } from "@/lib/auth/current-user";
import Link from "next/link";
import { Suspense } from "react";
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
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Brain" };

const SECTIONS = [
  { id: "about", label: "About you", description: "What you do, who you write for, and what your posts should do." },
  { id: "voice", label: "Your voice", description: "How you sound: a short summary, rules I follow, and lines that do and don't sound like you." },
  { id: "memories", label: "Memories", description: "Facts to keep in mind: news, numbers, people, things not to mention yet." },
  { id: "posts", label: "Past posts", description: "I learn your voice from these. I never post them again." },
  { id: "limits", label: "Today's limits", description: "These reset over 24 hours, so a busy day never locks you out for long." },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

function chosenSection(value: string | string[] | undefined): SectionId {
  return SECTIONS.find((section) => section.id === value)?.id ?? "about";
}

// Everything the head of content knows about you: a list of sections on the left and the
// chosen one on the right (on phones the list becomes a row of tabs). All of it is optional.
export default function BrainPage({ searchParams }: PageProps<"/brain">) {
  return (
    <AppPage
      title="Brain"
      description="What I know about you. I read all of this before I write. Everything is optional."
      width="wide"
    >
      <div className="grid items-start gap-6 md:grid-cols-[220px_1fr] md:gap-10">
        <Suspense fallback={<SectionNav current={null} />}>
          <ChosenNav searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<SectionSkeleton rows={3} />}>
          <ChosenSection searchParams={searchParams} />
        </Suspense>
      </div>
    </AppPage>
  );
}

async function ChosenNav({ searchParams }: { searchParams: PageProps<"/brain">["searchParams"] }) {
  const params = await searchParams;
  return <SectionNav current={chosenSection(params.section)} />;
}

function SectionNav({ current }: { current: SectionId | null }) {
  return (
    <nav aria-label="Brain sections" className="-mx-5 flex gap-1 overflow-x-auto px-5 md:sticky md:top-6 md:mx-0 md:flex-col md:px-0">
      {SECTIONS.map((section) => (
        <Link
          key={section.id}
          href={`/brain?section=${section.id}`}
          aria-current={current === section.id ? "page" : undefined}
          className={cn(
            "press flex min-h-10 items-center rounded-full px-4 text-[15px] font-medium whitespace-nowrap",
            current === section.id ? "bg-app-raised text-white" : "text-app-muted hover:bg-app-card hover:text-white",
          )}
        >
          {section.label}
        </Link>
      ))}
    </nav>
  );
}

async function ChosenSection({ searchParams }: { searchParams: PageProps<"/brain">["searchParams"] }) {
  const params = await searchParams;
  const id = chosenSection(params.section);
  const section = SECTIONS.find((item) => item.id === id) ?? SECTIONS[0];
  return (
    <section className="flex min-w-0 max-w-[720px] flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-[24px] font-semibold tracking-[-0.02em]">{section.label}</h2>
        <p className="text-[15px] leading-[1.4] text-app-muted">{section.description}</p>
      </div>
      {id === "about" ? <Background /> : null}
      {id === "voice" ? <Voice /> : null}
      {id === "memories" ? (
        <>
          <MemoryForm />
          <Memories />
        </>
      ) : null}
      {id === "posts" ? <Posts /> : null}
      {id === "limits" ? <Limits /> : null}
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
          {canLearn ? (
            "I can learn how you write from your past posts, or you can describe it yourself below."
          ) : (
            <>
              Describe how you write in a few lines, or{" "}
              <Link href="/brain?section=posts" className="text-content underline">
                add {MIN_POSTS_FOR_VOICE} or more past posts
              </Link>{" "}
              and I&apos;ll learn it from them.
            </>
          )}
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
