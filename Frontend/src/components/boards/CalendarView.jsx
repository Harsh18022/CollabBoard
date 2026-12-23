import { useState } from "react";
import { daysFromToday, fromDayKey, toDayKey } from "../../utils/dates";
import { byUrgency, dueLabel } from "../../utils/taskMeta";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_PER_DAY = 3;

// Full weeks, Monday to Sunday, that cover the month
function weeksOf(year, month) {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: Math.ceil((lead + days) / 7) }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => new Date(year, month, 1 - lead + w * 7 + d))
  );
}

const chipTone = (task) => {
  if (task.status === "done") return "bg-[#CBF1DC] text-green-950 line-through decoration-green-800/60";
  if (dueLabel(task)?.tone === "late") return "bg-red-100 text-red-800";
  if (task.priority === "high") return "bg-[#FFDCE3] text-[#8F1D38]";
  return "bg-brand-card text-brand-ink";
};

function TaskChip({ task, onOpen, wrap = false }) {
  return (
    <button
      type="button"
      title={task.title}
      onClick={() => onOpen(task._id)}
      className={`block w-full rounded-lg px-2 py-1 text-left text-sm font-bold hover:brightness-95 ${wrap ? "wrap-anywhere" : "truncate"} ${chipTone(task)}`}
    >
      {task.title}
    </button>
  );
}

export default function CalendarView({ tasks, onOpen }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [expandedDay, setExpandedDay] = useState("");

  const byDay = Object.groupBy(tasks.toSorted(byUrgency), (t) => t.dueDate || "none");
  const undated = (byDay.none ?? []).filter((t) => t.status !== "done");
  const weeks = weeksOf(month.getFullYear(), month.getMonth());
  const monthPrefix = toDayKey(month).slice(0, 7);
  const agenda = Object.keys(byDay).filter((key) => key.startsWith(monthPrefix)).sort();
  const longDate = (date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  const move = (by) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));
  const navButton = "grid h-10 place-items-center rounded-xl bg-brand-card px-3.5 text-sm font-bold hover:bg-[#D3E1FF]";
  const arrow = (d) => (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  );

  return (
    <div className="p-1 sm:p-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 aria-live="polite" className="text-xl font-bold">
          {month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        </h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} aria-label="Previous month" className={navButton}>{arrow("M15 5l-7 7 7 7")}</button>
          <button type="button" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))} className={navButton}>Today</button>
          <button type="button" onClick={() => move(1)} aria-label="Next month" className={navButton}>{arrow("M9 5l7 7-7 7")}</button>
        </div>
      </div>

      {/* Month grid from tablet width up */}
      <table className="mt-4 hidden w-full table-fixed border-separate border-spacing-1 md:table">
        <thead>
          <tr>{WEEKDAYS.map((d) => <th key={d} scope="col" className="pb-1 text-left text-sm font-bold text-brand-muted">{d}</th>)}</tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={toDayKey(week[0])}>
              {week.map((date) => {
                const key = toDayKey(date);
                const dayTasks = byDay[key] ?? [];
                const visible = expandedDay === key ? dayTasks : dayTasks.slice(0, MAX_PER_DAY);
                const hidden = dayTasks.length - visible.length;
                const inMonth = date.getMonth() === month.getMonth();
                const isToday = daysFromToday(date) === 0;
                return (
                  <td key={key} className={`h-28 rounded-xl p-1.5 align-top ${inMonth ? "bg-brand-tab" : ""}`}>
                    <time
                      dateTime={key}
                      aria-current={isToday ? "date" : undefined}
                      className={`mb-1 grid size-7 place-items-center rounded-full text-sm font-bold ${isToday ? "bg-brand-blue text-white" : inMonth ? "" : "text-brand-muted"}`}
                    >
                      {date.getDate()}
                    </time>
                    <div className="space-y-1">
                      {visible.map((t) => <TaskChip key={t._id} task={t} onOpen={onOpen} />)}
                      {hidden > 0 && (
                        <button type="button" onClick={() => setExpandedDay(key)} className="rounded px-2 text-sm font-bold text-brand-blue hover:underline">
                          {hidden} more
                        </button>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* A phone is too narrow for seven columns, so list the days that have tasks */}
      <div className="mt-4 md:hidden">
        {agenda.length === 0 && <p className="rounded-2xl bg-brand-tab px-4 py-8 text-center font-semibold text-brand-muted">Nothing is due this month.</p>}
        {agenda.map((key) => (
          <section key={key} className="mb-3 rounded-2xl bg-brand-tab p-3">
            <h3 className="mb-2 text-sm font-bold">
              {longDate(fromDayKey(key))}
              {daysFromToday(fromDayKey(key)) === 0 && <span className="ml-2 rounded-full bg-brand-blue px-2 py-0.5 text-white">Today</span>}
            </h3>
            <div className="space-y-1.5">{byDay[key].map((t) => <TaskChip key={t._id} task={t} onOpen={onOpen} wrap />)}</div>
          </section>
        ))}
      </div>

      {undated.length > 0 && (
        <section className="mt-4">
          <h3 className="font-bold">No due date</h3>
          <p className="text-sm font-medium text-brand-muted">Open a task to put it on the calendar.</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {undated.map((t) => <li key={t._id} className="max-w-full"><TaskChip task={t} onOpen={onOpen} /></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
