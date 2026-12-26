import type { Metadata } from "next";
import { Suspense } from "react";
import { savePosts } from "@/features/onboarding/actions";
import { PostsForm } from "@/features/onboarding/components/posts-form";
import { StepHeader } from "@/features/onboarding/components/step-header";
import { getMySourcePosts } from "@/features/onboarding/queries";
import { MIN_POSTS } from "@/features/onboarding/schemas";
import OnboardingLoading from "../loading";

export const metadata: Metadata = { title: "Your posts" };

export default function PostsStepPage() {
  return (
    <>
      <StepHeader step="/onboarding/posts" backHref="/onboarding/goals" title="Show me how you write.">
        Paste {MIN_POSTS} or more posts you&apos;ve already shared. I&apos;ll learn your voice from these.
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
