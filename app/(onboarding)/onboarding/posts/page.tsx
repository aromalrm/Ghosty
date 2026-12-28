import type { Metadata } from "next";
import { Suspense } from "react";
import { savePosts } from "@/features/onboarding/actions";
import { PostsForm } from "@/features/onboarding/components/posts-form";
import { StepHeader } from "@/features/onboarding/components/step-header";
import { getMySourcePosts } from "@/features/onboarding/queries";
import { MIN_POSTS_FOR_VOICE } from "@/features/onboarding/schemas";
import OnboardingLoading from "../loading";

export const metadata: Metadata = { title: "Your past posts" };

export default function PostsStepPage() {
  return (
    <>
      <StepHeader backHref="/brain?section=posts" title="Show me how you write.">
        Paste a few posts you&apos;ve already shared. I&apos;ll learn your voice from {MIN_POSTS_FOR_VOICE} or more, and I never
        post them again.
      </StepHeader>
      <Suspense fallback={<OnboardingLoading />}>
        <SavedPostsForm />
      </Suspense>
    </>
  );
}

async function SavedPostsForm() {
  const posts = await getMySourcePosts();
  return (
    <PostsForm
      action={savePosts}
      defaultNetwork={posts[0]?.network ?? "linkedin"}
      defaultPosts={posts.map((post) => post.content)}
    />
  );
}
