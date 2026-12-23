import { useState } from "react";
import Modal from "../Modal";
import MemberOptions from "./MemberOptions";
import TaskComments from "./TaskComments";
import { allowedDependencies } from "../../utils/dependencies";
import { COLUMNS, PRIORITIES } from "../../utils/taskMeta";

const inputClass =
  "mt-1.5 h-12 w-full rounded-xl border-2 border-brand-line bg-white px-2 text-sm font-semibold sm:px-3 sm:text-base disabled:bg-brand-tab disabled:text-brand-muted";

const errorText = (err, fallback) => err.response?.data?.message || fallback;

export default function TaskDialog({ task, tasks, members, userId, onSave, onDelete, onClose }) {
  const options = allowedDependencies(tasks, task._id);
  const [original] = useState(task); // what was on screen when the dialog opened
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [dependsOn, setDependsOn] = useState(task.dependsOn);
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority ?? "medium");
  const [assignee, setAssignee] = useState(task.assignee ?? "");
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
    const next = {
      title: title.trim(),
      description: description.trim(),
      dependsOn: dependsOn.filter((id) => options.some((t) => t._id === id)),
      status: willLock ? original.status : status,
      priority,
      dueDate,
      assignee: assignee || null,
    };
    // Send only what was edited here, so a teammate's change to another field survives
    const same = (a, b) => JSON.stringify(a ?? "") === JSON.stringify(b ?? "");
    const changes = Object.fromEntries(Object.entries(next).filter(([field, value]) => !same(value, original[field])));
    if (Object.keys(changes).length === 0) return onClose();
    run(() => onSave(task._id, changes), "Couldn't save the task. Try again.");
  };

  return (
    <Modal titleId="task-title" wide onClose={onClose}>
      <h2 id="task-title" className="text-xl font-bold">Task details</h2>
      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
        <form onSubmit={handleSave}>
          <label className="block font-bold">
            Task
            <input value={title} onChange={(e) => setTitle(e.target.value)} required pattern=".*\S.*" className={inputClass} />
          </label>
          <label className="mt-4 block font-bold">
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
              rows={3}
              placeholder="What does done look like?"
              className="mt-1.5 field-sizing-content max-h-48 min-h-24 w-full resize-none rounded-xl border-2 border-brand-line bg-white px-3 py-2.5 font-medium placeholder:text-brand-muted"
            />
          </label>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
            <label className="min-w-0 font-bold">
              Assigned to
              <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className={inputClass}>
                <MemberOptions members={members} userId={userId} />
              </select>
            </label>
            <label className="min-w-0 font-bold">
              Column
              <select
                id="task-status"
                value={willLock ? task.status : status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={willLock}
                className={inputClass}
              >
                {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </label>
            <label className="min-w-0 font-bold">
              Priority
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputClass}>
                {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </label>
            <label className="min-w-0 font-bold">
              Due date
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} max="9999-12-31" className={inputClass} />
            </label>
          </div>

          {willLock && <p className="mt-2 text-sm font-semibold text-amber-900">Locked tasks can't change column.</p>}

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
              <ul className="mt-3 max-h-40 overflow-y-auto rounded-xl bg-brand-tab p-1.5">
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
        <div className="mt-7 border-t-2 border-brand-card pt-5 lg:mt-0 lg:border-t-0 lg:border-l-2 lg:pt-0 lg:pl-7">
          <TaskComments taskId={task._id} />
        </div>
      </div>
    </Modal>
  );
}
