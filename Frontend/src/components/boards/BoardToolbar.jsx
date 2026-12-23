import { DUE_FILTERS, NO_FILTERS, hasFilters } from "../../utils/filterTasks";
import { PRIORITIES } from "../../utils/taskMeta";

function Toggle({ label, value, options, onChange }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-2xl bg-white p-1">
      {options.map(({ id, title }) => (
        <button
          key={String(id)}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`rounded-xl px-3.5 py-2 text-sm font-bold sm:px-4 ${value === id ? "bg-brand-blue text-white" : "text-brand-muted hover:text-brand-ink"}`}
        >
          {title}
        </button>
      ))}
    </div>
  );
}

const selectClass = "h-11 min-w-0 flex-1 rounded-2xl bg-white px-3 text-sm font-bold sm:flex-none";

export default function BoardToolbar({ view, onView, onlyMine, onOnlyMine, myCount, filters, onFilters, shown, total, onActivity, onPlan }) {
  const set = (e) => onFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <Toggle
          label="View"
          value={view}
          onChange={onView}
          options={[{ id: "board", title: "Board" }, { id: "calendar", title: "Calendar" }]}
        />
        <Toggle
          label="Whose tasks"
          value={onlyMine}
          onChange={onOnlyMine}
          options={[{ id: false, title: "All tasks" }, { id: true, title: myCount ? `My tasks (${myCount})` : "My tasks" }]}
        />
        <button type="button" onClick={onActivity} className="h-11 rounded-2xl bg-white px-4 text-sm font-bold text-brand-blue hover:bg-brand-card">
          Activity
        </button>
        {onPlan && (
          <button type="button" onClick={onPlan} className="h-11 rounded-2xl bg-[#FFC44D] px-4 text-sm font-bold text-brand-ink hover:bg-[#FFB52E]">
            Plan with AI
          </button>
        )}
        <div className="flex w-full flex-wrap gap-2.5 lg:ml-auto lg:w-auto lg:flex-nowrap">
          <input
            type="search"
            name="search"
            value={filters.search}
            onChange={set}
            placeholder="Search tasks"
            aria-label="Search tasks"
            className="h-11 w-full min-w-0 rounded-2xl bg-white px-4 text-sm font-semibold placeholder:text-brand-muted sm:w-auto sm:flex-1 lg:w-48"
          />
          <select name="priority" value={filters.priority} onChange={set} aria-label="Filter by priority" className={selectClass}>
            <option value="">Any priority</option>
            {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.title} priority</option>)}
          </select>
          <select name="due" value={filters.due} onChange={set} aria-label="Filter by due date" className={selectClass}>
            <option value="">Any due date</option>
            {DUE_FILTERS.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
          </select>
        </div>
      </div>
      {hasFilters(filters) && (
        <p role="status" className="mt-3 text-sm font-semibold text-brand-muted">
          Showing {shown} of {total} {total === 1 ? "task" : "tasks"}{" "}
          <button type="button" onClick={() => onFilters(NO_FILTERS)} className="ml-1 rounded font-bold text-brand-blue hover:underline">
            Clear filters
          </button>
        </p>
      )}
    </div>
  );
}
