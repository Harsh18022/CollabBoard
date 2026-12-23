const Activity = require("../models/Activity");
const { createItem } = require("./feed");

// Adds a line to the board's history and shows it live. The change itself has
// already been saved, so a failure here is only logged.
async function logActivity(req, boardId, entry) {
  try {
    const item = await createItem(Activity, { boardId, actor: req.userId, ...entry }, "actor");
    req.app.get("io").to(boardId.toString()).emit("newActivity", item);
  } catch (err) {
    console.error("Failed to log activity", err.message);
  }
}

const idSet = (ids) => ids.map(String).sort().join();

// The history lines for a task edit. Must be called before the task is updated.
function describeChanges(task, changes, assigneeName) {
  const entries = [];
  const add = (type, value = "") => entries.push({ type, value, taskId: task._id, taskTitle: task.title });

  if ("title" in changes && changes.title !== task.title) add("renamed", changes.title);
  if ("status" in changes && changes.status !== task.status) add("moved", changes.status);
  if ("assignee" in changes && String(changes.assignee ?? "") !== String(task.assignee ?? "")) add("assigned", assigneeName);
  if ("priority" in changes && changes.priority !== task.priority) add("priority", changes.priority);
  if ("dueDate" in changes && changes.dueDate !== task.dueDate) add("dueDate", changes.dueDate);
  if ("dependsOn" in changes && idSet(changes.dependsOn) !== idSet(task.dependsOn)) add("dependencies");
  if ("description" in changes && changes.description !== task.description) add("description");
  return entries;
}

module.exports = { logActivity, describeChanges };
