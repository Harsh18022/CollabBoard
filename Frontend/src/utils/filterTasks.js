import { daysFromToday, fromDayKey } from "./dates";

export const NO_FILTERS = { search: "", priority: "", due: "" };

export const DUE_FILTERS = [
  { id: "overdue", title: "Overdue" },
  { id: "today", title: "Due today" },
  { id: "week", title: "Next 7 days" },
  { id: "none", title: "No due date" },
];

export const hasFilters = ({ search, priority, due }) => Boolean(search.trim() || priority || due);

const matchesDue = (task, due) => {
  if (due === "none") return !task.dueDate;
  if (!task.dueDate) return false;
  const days = daysFromToday(fromDayKey(task.dueDate));
  if (due === "overdue") return days < 0 && task.status !== "done";
  if (due === "today") return days === 0;
  return days >= 0 && days < 7;
};

export function filterTasks(tasks, { search, priority, due }) {
  const words = search.trim().toLowerCase();
  return tasks.filter(
    (t) =>
      (!words || `${t.title}\n${t.description ?? ""}`.toLowerCase().includes(words)) &&
      (!priority || (t.priority ?? "medium") === priority) &&
      (!due || matchesDue(t, due))
  );
}
