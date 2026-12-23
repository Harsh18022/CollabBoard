export default function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5.5" fill="#FFC44D" />
        <rect x="11" y="11" width="18" height="18" rx="5.5" fill="#FFFFFF" />
        <path d="M16 20.3l3 3 5.2-6" fill="none" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      CollabBoard
    </span>
  );
}
