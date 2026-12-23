import { useSyncExternalStore } from "react";
import { isWaiting, subscribe } from "../api/serverWait";

export default function ServerNotice() {
  const waiting = useSyncExternalStore(subscribe, isWaiting);
  if (!waiting) return null;
  return (
    <p
      role="status"
      className="fixed inset-x-3 top-3 z-30 mx-auto max-w-md rounded-2xl bg-brand-ink px-5 py-3 text-center text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgb(20_18_122/0.7)]"
    >
      Starting the server. This can take a minute, and then we'll carry on by ourselves.
    </p>
  );
}
