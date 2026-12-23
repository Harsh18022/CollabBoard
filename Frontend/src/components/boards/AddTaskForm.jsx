import { useState } from "react";
import MemberOptions from "./MemberOptions";
import { PRIORITIES } from "../../utils/taskMeta";

// assignee stays null until someone picks a value, so the default can apply
const EMPTY = { title: "", priority: "medium", dueDate: "", assignee: null };
const smallInput = "mt-0.5 w-full rounded-lg bg-brand-card px-2 py-1.5 text-sm font-semibold text-brand-ink";

export default function AddTaskForm({ members, userId, defaultAssignee, onAdd }) {
  const [task, setTask] = useState(EMPTY);
  const [adding, setAdding] = useState(false);

  const assignee = task.assignee ?? defaultAssignee;

  const handleChange = (e) => setTask({ ...task, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = task.title.trim();
    if (!title) return;
    setAdding(true);
    if (await onAdd({ ...task, title, assignee: assignee || null })) setTask(EMPTY);
    setAdding(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-3 rounded-2xl bg-white p-1.5 focus-within:ring-3 focus-within:ring-brand-blue">
      <div className="flex gap-2">
        <input
          name="title"
          value={task.title}
          onChange={handleChange}
          placeholder="What needs to get done?"
          aria-label="New task"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-2.5 py-1.5 font-medium placeholder:text-brand-muted focus:outline-none"
        />
        <button type="submit" disabled={adding} className="shrink-0 rounded-xl bg-brand-blue px-4 py-1.5 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-75">
          Add
        </button>
      </div>
      {/* Extra details appear once there is a task to describe */}
      {task.title.trim() && (
        <div className="mt-2 grid grid-cols-2 gap-2 px-1 pb-1">
          <label className="col-span-2 text-sm font-bold">
            Assign to
            <select name="assignee" value={assignee} onChange={handleChange} className={smallInput}>
              <MemberOptions members={members} userId={userId} />
            </select>
          </label>
          <label className="text-sm font-bold">
            Priority
            <select name="priority" value={task.priority} onChange={handleChange} className={smallInput}>
              {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold">
            Due date
            <input type="date" name="dueDate" value={task.dueDate} onChange={handleChange} max="9999-12-31" className={smallInput} />
          </label>
        </div>
      )}
    </form>
  );
}
