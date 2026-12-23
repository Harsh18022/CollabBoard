import { daysFromToday, fromDayKey, shortDate } from "./dates";

export const COLUMNS = [
  { id: "todo", title: "To do", tint: "#E4ECFF", empty: "Add the first task above." },
  { id: "in-progress", title: "In progress", tint: "#D3E1FF", empty: "Drag a task here when you start it." },
  { id: "done", title: "Done", tint: "#D3F4E2", empty: "Finished tasks land here." },
];

export const PRIORITIES = [
  { id: "high", title: "High" },
  { id: "medium", title: "Medium" },
  { id: "low", title: "Low" },
];

export const titleOf = (list, id) => list.find((item) => item.id === id)?.title ?? id;

const rank = (task) => {
  const i = PRIORITIES.findIndex((p) => p.id === task.priority);
  return i === -1 ? 1 : i; // tasks saved before priorities existed count as medium
};

// Highest priority first, then the nearest due date; undated tasks go last
export const byUrgency = (a, b) =>
  rank(a) - rank(b) || (a.dueDate || "9999").localeCompare(b.dueDate || "9999");

export function dueLabel(task) {
  if (!task.dueDate) return null;
  const due = fromDayKey(task.dueDate);
  const days = daysFromToday(due);
  const date = shortDate(due);

  if (task.status === "done") return { text: `Due ${date}`, tone: "calm" };
  if (days < 0) return { text: `Overdue, was due ${date}`, tone: "late" };
  if (days === 0) return { text: "Due today", tone: "soon" };
  if (days === 1) return { text: "Due tomorrow", tone: "soon" };
  return { text: `Due ${date}`, tone: "calm" };
}
