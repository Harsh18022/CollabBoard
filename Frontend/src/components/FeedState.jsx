import { useState } from "react";

// Loading, failed and empty states of a feed
export function FeedState({ feed, emptyTitle, emptyText }) {
  if (feed.status === "loading") {
    return <p role="status" className="py-6 text-center font-semibold text-brand-muted">Loading…</p>;
  }
  if (feed.status === "error") {
    return (
      <div role="alert" className="py-6 text-center">
        <p className="font-bold">This didn't load</p>
        <button type="button" onClick={feed.retry} className="mt-3 rounded-xl bg-brand-blue px-4 py-2 font-bold text-white hover:bg-brand-blue-deep">
          Try again
        </button>
      </div>
    );
  }
  if (feed.items.length > 0) return null;
  return (
    <div className="px-4 py-6 text-center">
      <p className="text-lg font-bold">{emptyTitle}</p>
      <p className="mt-1 font-medium text-brand-muted">{emptyText}</p>
    </div>
  );
}

export function OlderButton({ feed, children }) {
  const [state, setState] = useState("idle"); // idle | loading | failed

  if (!feed.hasMore) return null;

  const handleClick = async () => {
    setState("loading");
    try {
      await feed.loadOlder();
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="py-3 text-center">
      <button type="button" onClick={handleClick} disabled={state === "loading"} className="rounded-xl px-4 py-2 text-sm font-bold text-brand-blue hover:bg-brand-card disabled:opacity-75">
        {state === "loading" ? "Loading…" : state === "failed" ? "Didn't load, try again" : children}
      </button>
    </div>
  );
}
