import { Draggable } from "@hello-pangea/dnd";
import { dueLabel } from "../utils/taskMeta";

const DUE_TONES = {
  late: "bg-red-100 text-red-800",
  soon: "bg-amber-100 text-amber-900",
  calm: "bg-brand-card text-brand-ink",
};

// Medium is the everyday case, so only high and low are called out
const PRIORITY_TAGS = {
  high: { text: "High priority", tone: "bg-[#FFDCE3] text-[#8F1D38]" },
  low: { text: "Low priority", tone: "bg-brand-card text-brand-muted" },
};

const Tag = ({ tone, children }) => (
  <span className={`rounded-lg px-2 py-0.5 text-sm font-bold ${tone}`}>{children}</span>
);

const LockIcon = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-amber-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Locked">
    <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
);

export default function TaskCard({ task, index, waitingFor, unlocks, onEdit }) {
  const due = dueLabel(task);
  const priority = task.status === "done" ? undefined : PRIORITY_TAGS[task.priority];

  return (
    <Draggable draggableId={task._id} index={index} isDragDisabled={task.isLocked}>
      {(provided, snapshot) => (
        <li
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`mb-3 rounded-2xl py-3 pr-2 pl-4 ${
            task.isLocked
              ? "border-2 border-dashed border-amber-400 bg-amber-50"
              : `cursor-grab border-2 border-transparent bg-white ${
                  snapshot.isDragging ? "shadow-[0_18px_30px_-12px_rgb(33_68_184/0.55)]" : "shadow-[0_3px_0_#B9CAF3]"
                }`
          }`}
        >
          <div className="flex items-start gap-2">
            {task.isLocked && <LockIcon />}
            <p className="min-w-0 flex-1 py-0.5 font-bold wrap-anywhere">{task.title}</p>
            <button
              type="button"
              onClick={() => onEdit(task._id)}
              aria-label={`Edit ${task.title}`}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-brand-muted hover:bg-brand-card hover:text-brand-ink"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </button>
          </div>
          {(due || priority) && (
            <p className="mt-1.5 flex flex-wrap gap-1.5">
              {priority && <Tag tone={priority.tone}>{priority.text}</Tag>}
              {due && <Tag tone={DUE_TONES[due.tone]}>{due.text}</Tag>}
            </p>
          )}
          {waitingFor.length > 0 && (
            <p className="mt-1.5 pr-2 text-sm font-semibold wrap-anywhere text-amber-900">
              Waiting for {waitingFor.map((t) => t.title).join(", ")}
            </p>
          )}
          {unlocks > 0 && (
            <p className="mt-1.5 text-sm font-semibold text-brand-blue">
              Finishing this helps unlock {unlocks} {unlocks === 1 ? "task" : "tasks"}
            </p>
          )}
        </li>
      )}
    </Draggable>
  );
}
