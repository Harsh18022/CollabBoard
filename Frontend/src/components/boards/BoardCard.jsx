import { Link } from "react-router-dom";
import { pickFor } from "../../utils/pickFor";

const THEMES = [
  { cover: "#D6E4FF", slab: "#3B82FF", edge: "#1F55C9", column: "#E4EDFF" },
  { cover: "#FFEBC2", slab: "#FFB52E", edge: "#D18A08", column: "#FFF4DC" },
  { cover: "#FFDCE3", slab: "#FF7A93", edge: "#D64C69", column: "#FFECF0" },
  { cover: "#CBF1DC", slab: "#22B96A", edge: "#158A4C", column: "#E2F8EC" },
];

const isoAt = (y) => `matrix(0.866 0.5 -0.866 0.5 104 ${y})`;

function Cover({ theme }) {
  return (
    <div className="flex h-32 items-end justify-center overflow-hidden rounded-2xl" style={{ background: theme.cover }}>
      <svg viewBox="0 0 208 130" className="h-28 transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transform-none" aria-hidden="true">
        {[16, 14, 12, 10].map((y) => (
          <rect key={y} transform={isoAt(y)} width="120" height="88" rx="6" fill={theme.edge} />
        ))}
        <rect transform={isoAt(8)} width="120" height="88" rx="6" fill={theme.slab} />
        <g transform={isoAt(8)}>
          {[8, 44, 80].map((x) => (
            <rect key={x} x={x} y="8" width="32" height="72" rx="4" fill={theme.column} />
          ))}
          <g fill="#FFFFFF" stroke={theme.edge} strokeOpacity="0.25">
            <rect x="12" y="14" width="24" height="14" rx="3" />
            <rect x="12" y="33" width="24" height="14" rx="3" />
            <rect x="48" y="14" width="24" height="14" rx="3" />
            <rect x="84" y="14" width="24" height="14" rx="3" />
            <rect x="84" y="33" width="24" height="14" rx="3" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export default function BoardCard({ board, onDelete }) {
  const count = board.members?.length || 1;
  return (
    <li className="group relative rounded-3xl bg-white p-3 shadow-[0_14px_30px_-20px_rgb(33_68_184/0.45)] transition-shadow hover:shadow-[0_20px_36px_-18px_rgb(33_68_184/0.6)]">
      <Cover theme={pickFor(board._id, THEMES)} />
      <div className="flex items-start gap-2 px-2 pt-4 pb-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-snug font-bold wrap-anywhere">
            {/* The link covers the whole card */}
            <Link to={`/board/${board._id}`} className="after:absolute after:inset-0 after:rounded-3xl">
              {board.title}
            </Link>
          </h3>
          <p className="mt-1 text-sm font-medium text-brand-muted">
            {count === 1 ? "Only you" : `${count} members`}
          </p>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(board)}
            aria-label={`Delete ${board.title}`}
            className="relative z-10 -mr-1 grid size-10 shrink-0 place-items-center rounded-xl text-brand-muted transition-colors hover:bg-red-100 hover:text-red-700"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l.8 11.200a2 2 0 0 0 2 1.800h5.400a2 2 0 0 0 2-1.800L17.5 7M10 11v5M14 11v5" />
            </svg>
          </button>
        )}
      </div>
    </li>
  );
}
