// Tasks that `taskId` may wait for: everything except itself and tasks that
// already wait for it (directly or through others), which would form a loop.
export function allowedDependencies(tasks, taskId) {
  const blocked = new Set([taskId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const t of tasks) {
      if (!blocked.has(t._id) && t.dependsOn.some((id) => blocked.has(id))) {
        blocked.add(t._id);
        grew = true;
      }
    }
  }
  return tasks.filter((t) => !blocked.has(t._id));
}
