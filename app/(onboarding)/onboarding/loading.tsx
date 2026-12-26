// Shown while a step loads its saved answers.
export default function OnboardingLoading() {
  return (
    <div role="status" className="flex flex-1 flex-col gap-[22px]">
      <span className="sr-only">Loading</span>
      <div className="h-11 animate-pulse rounded-full bg-app-card" />
      <div className="h-20 animate-pulse rounded-3xl bg-app-card" />
      <div className="h-40 animate-pulse rounded-3xl bg-app-card" />
    </div>
  );
}
