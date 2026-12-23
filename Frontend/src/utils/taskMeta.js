export const PRIORITIES = [
  { id: "high", title: "High" },
  { id: "medium", title: "Medium" },
  { id: "low", title: "Low" },
];

const rank = (task) => {
  const i = PRIORITIES.findIndex((p) => p.id === task.priority);
  return i === -1 ? 1 : i; // tasks saved before priorities existed count as medium
};

// Highest priority first, then the nearest due date; undated tasks go last
export const byUrgency = (a, b) =>
  rank(a) - rank(b) || (a.dueDate || "9999").localeCompare(b.dueDate || "9999");

// Due dates are plain "YYYY-MM-DD" days, so everyone sees the same day in any time zone
const toDay = (value) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function dueLabel(task) {
  if (!task.dueDate) return null;
  const due = toDay(task.dueDate);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((due - today) / 86400000);
  const date = due.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(due.getFullYear() !== today.getFullYear() && { year: "numeric" }),
  });

  if (task.status === "done") return { text: `Due ${date}`, tone: "calm" };
  if (days < 0) return { text: `Overdue, was due ${date}`, tone: "late" };
  if (days === 0) return { text: "Due today", tone: "soon" };
  if (days === 1) return { text: "Due tomorrow", tone: "soon" };
  return { text: `Due ${date}`, tone: "calm" };
}
