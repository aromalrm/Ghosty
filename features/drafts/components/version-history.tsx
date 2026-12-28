import { Button } from "@/components/ui/button";
import { restoreDraftVersion } from "../actions";

type Version = { id: string; version: number; content: string; author: string; created_at: string };

// Every version, newest first. Using an old one copies it to the top as a new version.
export function VersionHistory({
  draftId,
  versions,
  currentId,
  locked,
}: {
  draftId: string;
  versions: Version[];
  currentId: string | null;
  locked: boolean;
}) {
  if (versions.length <= 1) {
    return <p className="text-[15px] leading-[1.4] text-app-muted">Only one version so far. Each change adds a new one here.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {versions.map((version) => (
        <li key={version.id} className="flex flex-col gap-2 rounded-2xl bg-app-card px-4 py-3.5">
          <div className="flex items-center justify-between gap-3 text-sm text-app-muted">
            <span>
              Version {version.version} · {version.author === "agent" ? "written by Ghosty" : "your edit"}
              {version.id === currentId ? " · current" : ""}
            </span>
            <time dateTime={version.created_at} suppressHydrationWarning>
              {new Date(version.created_at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
            </time>
          </div>
          <p className="line-clamp-2 text-[15px] leading-[1.4] whitespace-pre-wrap">{version.content}</p>
          {version.id !== currentId && !locked ? (
            <form action={restoreDraftVersion}>
              <input type="hidden" name="draftId" value={draftId} />
              <input type="hidden" name="versionId" value={version.id} />
              <Button type="submit" variant="quiet" size="sm">
                Use this version
              </Button>
            </form>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
