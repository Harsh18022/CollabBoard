import { Link } from "react-router-dom";

export default function BackLink() {
  return (
    <Link to="/boards" className="mt-7 inline-flex items-center gap-1.5 rounded-md text-sm font-bold text-blue-50 hover:underline focus-visible:outline-white">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      All boards
    </Link>
  );
}
