import Avatar from "../Avatar";
import { FeedState, OlderButton } from "../FeedState";
import useFeed from "../../hooks/useFeed";
import { dayLabel, fromDayKey, shortDate, timeLabel } from "../../utils/dates";
import { COLUMNS, PRIORITIES, titleOf } from "../../utils/taskMeta";

// What happened, with `task` standing for the task's name
function describe({ type, value }, task) {
  switch (type) {
    case "added": return <>added {task}</>;
    case "deleted": return <>deleted {task}</>;
    case "renamed": return <>renamed {task} to <b>{value}</b></>;
    case "moved": return <>moved {task} to <b>{titleOf(COLUMNS, value)}</b></>;
    case "assigned": return value ? <>assigned {task} to <b>{value}</b></> : <>left {task} with no one assigned</>;
    case "priority": return <>set {task} to <b>{titleOf(PRIORITIES, value).toLowerCase()} priority</b></>;
    case "dueDate": return value ? <>made {task} due on <b>{shortDate(fromDayKey(value))}</b></> : <>removed the due date from {task}</>;
    case "dependencies": return <>changed what {task} waits for</>;
    case "description": return <>updated the description of {task}</>;
    case "commented": return <>commented on {task}</>;
    case "joined": return <>joined the board</>;
    case "planned": return <>added <b>{value} {value === "1" ? "task" : "tasks"}</b> from an AI plan</>;
    case "left": return <>left the board</>;
    case "removed": return <>removed <b>{value}</b> from the board</>;
    default: return <>changed {task}</>;
  }
}

export default function ActivityView({ boardId, tasks, onOpenTask }) {
  const feed = useFeed(`/activity/board/${boardId}`, "newActivity", "boardId", boardId);
  const newestFirst = feed.items.toReversed();

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
      <FeedState feed={feed} emptyTitle="Nothing has happened yet" emptyText="Changes to tasks on this board will show up here." />
      <ol>
        {newestFirst.map((item, i) => {
          const date = new Date(item.createdAt);
          const day = dayLabel(date);
          const newDay = i === 0 || dayLabel(new Date(newestFirst[i - 1].createdAt)) !== day;
          const name = item.actor?.name ?? "Former member";
          const task = tasks.some((t) => t._id === item.taskId) ? (
            <button type="button" onClick={() => onOpenTask(item.taskId)} className="rounded text-left font-bold text-brand-blue hover:underline">
              {item.taskTitle}
            </button>
          ) : (
            <b>{item.taskTitle}</b>
          );
          return (
            <li key={item._id}>
              {newDay && <p className="pt-4 pb-1 text-sm font-bold text-brand-muted">{day}</p>}
              <div className="flex gap-2.5 py-2">
                <Avatar person={{ _id: item.actor?._id ?? "gone", name }} />
                <p className="min-w-0 flex-1 font-medium wrap-anywhere">
                  <b>{name}</b> {describe(item, task)}
                  <time dateTime={item.createdAt} className="block text-sm text-brand-muted">{timeLabel(date)}</time>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      <OlderButton feed={feed}>Show older activity</OlderButton>
    </div>
  );
}
