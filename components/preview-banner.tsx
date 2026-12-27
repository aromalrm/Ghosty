import { isUiPreview } from "@/lib/preview/mode";

// A thin strip on every page while the design preview is on, so nobody mistakes the
// sample data for real data.
export function PreviewBanner() {
  if (!isUiPreview()) return null;
  return (
    <p className="bg-butter px-4 py-1.5 text-center text-[13px] text-ink">
      Design preview: sample data only. Nothing is saved, and nothing is posted.
    </p>
  );
}
