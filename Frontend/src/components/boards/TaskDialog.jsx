import { useState } from "react";
import Modal from "../Modal";
import { allowedDependencies } from "../../utils/dependencies";
import { PRIORITIES } from "../../utils/taskMeta";

const inputClass =
  "mt-1.5 w-full rounded-xl border-2 border-brand-line bg-white px-3 py-2.5 font-semibold disabled:bg-brand-tab disabled:text-brand-muted";

const errorText = (err, fallback) => err.response?.data?.message || fallback;

export default function TaskDialog({ task, tasks, columns, onSave, onDelete, onClose }) {
  const options = allowedDependencies(tasks, task._id);
  const [dependsOn, setDependsOn] = useState(task.dependsOn);
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority ?? "medium");
  const [dueDate, setDueDate] = useState(task.dueDate ?? "");
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const willLock =
    task.status !== "done" && options.some((t) => dependsOn.includes(t._id) && t.status !== "done");

  const toggle = (id) =>
    setDependsOn((list) => (list.includes(id) ? list.filter((d) => d !== id) : [...list, id]));

  const run = async (action, fallback) => {
    setError("");
    setPending(true);
    try {
      await action();
      onClose();
    } catch (err) {
      setError(errorText(err, fallback));
      setPending(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const existing = dependsOn.filter((id) => options.some((t) => t._id === id));
    run(
      () =>
        onSave(task._id, {
          dependsOn: existing,
          status: willLock ? task.status : status,
          priority,
          dueDate,
        }),
      "Couldn't save the task. Try again."
    );
  };

  return (
    <Modal titleId="task-title" onClose={onClose}>
      <form onSubmit={handleSave}>
        <h2 id="task-title" className="text-xl font-bold wrap-anywhere">{task.title}</h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="font-bold">
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass}>
              {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </label>
          <label className="font-bold">
            Due date
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} max="9999-12-31" className={inputClass} />
          </label>
        </div>

        <fieldset className="mt-5">
          <legend className="font-bold">Waits for</legend>
          <p className="text-sm font-medium text-brand-muted">
            This task stays locked until every task you tick is done.
          </p>
          {options.length === 0 ? (
            <p className="mt-3 rounded-xl bg-brand-tab px-4 py-3 text-sm font-semibold text-brand-muted">
              No other task can be picked yet.
            </p>
          ) : (
            <ul className="mt-3 max-h-56 overflow-y-auto rounded-xl bg-brand-tab p-1.5">
              {options.map((t) => (
                <li key={t._id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 font-semibold hover:bg-brand-card">
                    <input
                      type="checkbox"
                      checked={dependsOn.includes(t._id)}
                      onChange={() => toggle(t._id)}
                      className="mt-1 size-4 shrink-0 accent-brand-blue"
                    />
                    <span className="min-w-0 flex-1 wrap-anywhere">{t.title}</span>
                    {t.status === "done" && <span className="text-sm text-green-800">Done</span>}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <label className="mt-5 block font-bold" htmlFor="task-status">Column</label>
        <select
          id="task-status"
          value={willLock ? task.status : status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={willLock}
          className={inputClass}
        >
          {columns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        {willLock && <p className="mt-1.5 text-sm font-semibold text-amber-900">Locked tasks can't change column.</p>}

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-800">{error}</p>}

        {confirming ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4">
            <p className="font-bold">Delete this task for everyone?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => onDelete(task._id), "Couldn't delete the task. Try again.")}
                className="rounded-xl bg-red-700 px-5 py-2.5 font-bold text-white hover:bg-red-800 disabled:opacity-75"
              >
                Delete task
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-xl px-5 py-2.5 font-bold hover:bg-red-100">
                Keep task
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setConfirming(true)} className="mr-auto rounded-xl px-3 py-2.5 font-bold text-red-700 hover:bg-red-100">
              Delete task
            </button>
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 font-bold hover:bg-brand-card">Cancel</button>
            <button type="submit" disabled={pending} className="rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-75">
              Save
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
}
