import { useEffect, useRef } from "react";

const TABS = [
  { id: "chat", title: "Chat" },
  { id: "activity", title: "Activity" },
];

export default function SidePanel({ tab, unread, onTab, onClose, children }) {
  const ref = useRef(null);

  // Lets Escape close the panel; the chat moves focus on to its text box
  useEffect(() => {
    if (!ref.current.contains(document.activeElement)) ref.current.focus();
  }, []);

  return (
    <aside
      ref={ref}
      tabIndex={-1}
      aria-label="Board chat and activity"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="fixed inset-0 z-20 flex flex-col overflow-hidden bg-white shadow-[0_24px_60px_-16px_rgb(20_18_122/0.5)] focus:outline-none sm:inset-y-6 sm:right-6 sm:left-auto sm:w-[370px] sm:rounded-[2rem]"
    >
      <header className="brand-panel flex items-center justify-between py-4 pr-4 pl-5 text-white">
        <div role="group" aria-label="Show" className="flex gap-1">
          {TABS.map(({ id, title }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => onTab(id)}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 font-bold focus-visible:outline-white ${tab === id ? "bg-white text-brand-ink" : "hover:bg-white/15"}`}
            >
              {title}
              {id === "chat" && unread > 0 && <UnreadBadge count={unread} />}
            </button>
          ))}
        </div>
        <button type="button" onClick={onClose} aria-label="Close panel" className="grid size-10 place-items-center rounded-xl bg-white/15 hover:bg-white/25 focus-visible:outline-white">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      {children}
    </aside>
  );
}

export function UnreadBadge({ count }) {
  return (
    <span className="relative grid h-6 min-w-6 place-items-center rounded-full bg-[#FFC44D] px-1.5 text-sm text-brand-ink">
      {count > 9 ? "9+" : count}
      <span className="sr-only"> unread</span>
    </span>
  );
}
