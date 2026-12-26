import type { WeeklyReview } from "@/lib/ai/weekly-review";
import { NETWORK_LABELS } from "@/features/drafts/rules";
import type { ReviewFacts, ReviewPost } from "../facts";

// Shows a saved review. The numbers beside each cited post come from the stored facts,
// never from the model's text.
export function ReviewView({ review, facts }: { review: WeeklyReview; facts: ReviewFacts }) {
  const byRef = new Map(facts.posts.map((post) => [post.ref, post]));
  return (
    <div className="flex flex-col gap-5">
      <p className="text-[17px] leading-[1.45]">{review.summary}</p>
      <Points title="What worked" items={review.worked} byRef={byRef} />
      <Points title="What didn't" items={review.didntWork} byRef={byRef} />
      <div className="flex flex-col gap-2">
        <h3 className="text-[15px] font-semibold text-app-muted">3 ideas for next week</h3>
        <ol className="flex flex-col gap-2">
          {review.ideas.map((idea) => (
            <li key={idea.idea} className="rounded-2xl bg-app-raised p-4">
              <p className="text-[16px] font-medium">{idea.idea}</p>
              <p className="text-[15px] leading-[1.4] text-app-muted">{idea.why}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Points({ title, items, byRef }: { title: string; items: WeeklyReview["worked"]; byRef: Map<string, ReviewPost> }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-[15px] font-semibold text-app-muted">{title}</h3>
      <ul className="flex flex-col gap-2">
        {items.map((item) => {
          const post = byRef.get(item.post);
          return (
            <li key={item.post + item.why} className="rounded-2xl bg-app-raised p-4">
              {post ? (
                <p className="text-sm text-app-muted">
                  {NETWORK_LABELS[post.network]} · {post.title} · <Numbers post={post} />
                </p>
              ) : null}
              <p className="text-[15px] leading-[1.4]">{item.why}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Numbers({ post }: { post: Pick<ReviewPost, "impressions" | "likes" | "comments" | "shares"> }) {
  const parts = [
    post.impressions !== null ? `${post.impressions.toLocaleString("en-US")} impressions` : null,
    post.likes !== null ? `${post.likes.toLocaleString("en-US")} likes` : null,
    post.comments !== null ? `${post.comments.toLocaleString("en-US")} comments` : null,
    post.shares !== null ? `${post.shares.toLocaleString("en-US")} reposts` : null,
  ].filter(Boolean);
  return <>{parts.length > 0 ? parts.join(" · ") : "No numbers yet"}</>;
}
