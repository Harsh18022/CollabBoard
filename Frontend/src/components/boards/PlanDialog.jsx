import { useState } from "react";
import API from "../../api/axios";
import { toDayKey } from "../../utils/dates";
import { PRIORITIES } from "../../utils/taskMeta";
import Modal from "../Modal";
import MemberOptions from "./MemberOptions";

const MAX_GOAL = 500;
const smallInput = "mt-0.5 h-10 w-full min-w-0 rounded-lg border-2 border-brand-line bg-white px-2 text-sm font-semibold";

export default function PlanDialog({ boardId, members, userId, onAdd, onClose }) {
  const [goal, setGoal] = useState("");
  // Suggested tasks being reviewed, or null before asking. `after` holds the
  // keys of other tasks here, so removing one doesn't shift the rest
  const [plan, setPlan] = useState(null);
  const [left, setLeft] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const run = async (action, fallback) => {
    setError("");
    setPending(true);
    try {
      await action();
    } catch (err) {
      setError(err.response?.data?.message || fallback);
    }
    setPending(false);
  };

  const handleSuggest = (e) => {
    e.preventDefault();
    if (!goal.trim()) return;
    run(async () => {
      const { data } = await API.post("/ai/plan", { boardId, goal, today: toDayKey(new Date()) });
      setPlan(data.tasks.map((task, i) => ({ ...task, key: i })));
      setLeft(data.left);
    }, "Couldn't reach the AI. Check your connection and try again.");
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const position = new Map(plan.map((task, i) => [task.key, i]));
    run(async () => {
      await onAdd(
        plan.map(({ title, description, priority, dueDate, assignee, after }) => ({
          title: title.trim(),
          description,
          priority,
          dueDate,
          assignee: assignee || null,
          after: after.map((key) => position.get(key)),
        }))
      );
      onClose();
    }, "Couldn't add the tasks. Try again.");
  };

  const change = (key, changes) => setPlan(plan.map((t) => (t.key === key ? { ...t, ...changes } : t)));
  const remove = (key) =>
    setPlan(plan.filter((t) => t.key !== key).map((t) => ({ ...t, after: t.after.filter((k) => k !== key) })));

  const errorBox = error && (
    <p role="alert" className="mt-4 rounded-xl bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-800">{error}</p>
  );

  if (!plan) {
    return (
      <Modal titleId="plan-title" onClose={onClose}>
        <form onSubmit={handleSuggest}>
          <h2 id="plan-title" className="text-xl font-bold">Plan with AI</h2>
          <label className="mt-4 block font-bold">
            What do you want to get done?
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={MAX_GOAL}
              rows={4}
              required
              autoFocus
              placeholder="Organise a college fest for 300 people on 15 January, with sponsors and online registration"
              className="mt-1.5 w-full resize-none rounded-xl border-2 border-brand-line px-3 py-2.5 font-medium placeholder:text-brand-muted"
            />
          </label>
          <p className="mt-2 text-sm font-medium text-brand-muted">
            Dates and details make a better plan. Your text, the open task titles on this board and members' roles are
            sent to Groq, an AI service. Members' names aren't added.
          </p>
          {errorBox}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 font-bold hover:bg-brand-card">Cancel</button>
            <button type="submit" disabled={pending} className="rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep disabled:cursor-wait disabled:opacity-75">
              {pending ? "Making a plan…" : "Suggest tasks"}
            </button>
          </div>
        </form>
      </Modal>
    );
  }

  return (
    <Modal titleId="plan-title" wide onClose={onClose}>
      <form onSubmit={handleAdd}>
        <h2 id="plan-title" className="text-xl font-bold">Check the plan</h2>
        <p className="mt-1 font-medium text-brand-muted">
          The AI can get things wrong. Change or remove anything before it goes on the board.
        </p>

        <ol className="mt-4 space-y-3">
          {plan.map((task) => {
            const waitsFor = plan.filter((t) => task.after.includes(t.key)).map((t) => t.title);
            return (
              <li key={task.key} className="rounded-2xl bg-brand-tab p-3 sm:p-4">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <input
                      value={task.title}
                      onChange={(e) => change(task.key, { title: e.target.value })}
                      required
                      pattern=".*\S.*"
                      maxLength={120}
                      aria-label="Task"
                      className="h-10 w-full rounded-lg border-2 border-brand-line bg-white px-2.5 font-bold"
                    />
                    {task.description && <p className="mt-1.5 text-sm font-medium wrap-anywhere text-brand-muted">{task.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(task.key)}
                    aria-label={`Remove ${task.title}`}
                    className="grid size-10 shrink-0 place-items-center rounded-lg text-brand-muted hover:bg-red-100 hover:text-red-700"
                  >
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <label className="min-w-0 text-sm font-bold">
                    Priority
                    <select value={task.priority} onChange={(e) => change(task.key, { priority: e.target.value })} className={smallInput}>
                      {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                    </select>
                  </label>
                  <label className="min-w-0 text-sm font-bold">
                    Due date
                    <input type="date" value={task.dueDate} onChange={(e) => change(task.key, { dueDate: e.target.value })} max="9999-12-31" className={smallInput} />
                  </label>
                  <label className="col-span-2 min-w-0 text-sm font-bold sm:col-span-1">
                    Assign to
                    <select value={task.assignee ?? ""} onChange={(e) => change(task.key, { assignee: e.target.value })} className={smallInput}>
                      <MemberOptions members={members} userId={userId} />
                    </select>
                  </label>
                </div>
                {waitsFor.length > 0 && (
                  <p className="mt-2 text-sm font-semibold wrap-anywhere text-amber-900">Waits for {waitsFor.join(", ")}</p>
                )}
              </li>
            );
          })}
        </ol>

        {plan.length === 0 && <p className="mt-4 text-center font-semibold text-brand-muted">You removed every task.</p>}
        {errorBox}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          <p className="mr-auto text-sm font-medium text-brand-muted">{left} AI {left === 1 ? "plan" : "plans"} left today</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setPlan(null);
            }}
            className="rounded-xl px-4 py-2.5 font-bold hover:bg-brand-card"
          >
            Change the goal
          </button>
          <button type="submit" disabled={pending || plan.length === 0} className="rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-60">
            {pending ? "Adding…" : `Add ${plan.length} ${plan.length === 1 ? "task" : "tasks"}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
