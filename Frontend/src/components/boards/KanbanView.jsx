import { DragDropContext } from "@hello-pangea/dnd";
import Column from "../Column";
import TaskCard from "../TaskCard";
import AddTaskForm from "./AddTaskForm";
import { byUrgency, COLUMNS } from "../../utils/taskMeta";

// `tasks` is what to show; `allTasks` is needed to name what a task waits for
export default function KanbanView({ tasks, allTasks, members, userId, emptyText, defaultAssignee, onAdd, onMove, onOpen }) {
  const waitingFor = (task) =>
    task.isLocked ? allTasks.filter((t) => task.dependsOn.includes(t._id) && t.status !== "done") : [];
  const unlocks = (task) =>
    task.status === "done" ? 0 : allTasks.filter((t) => t.dependsOn.includes(task._id) && t.status !== "done").length;

  const handleDragEnd = ({ source, destination, draggableId }) => {
    if (!destination || source.droppableId === destination.droppableId) return;
    onMove(draggableId, destination.droppableId);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto rounded-3xl sm:gap-4 lg:grid lg:grid-cols-3 lg:overflow-visible">
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter((t) => t.status === column.id);
          if (column.id !== "done") columnTasks.sort(byUrgency);
          return (
            <Column
              key={column.id}
              column={emptyText ? { ...column, empty: emptyText } : column}
              count={columnTasks.length}
              header={column.id === "todo" && (
                <AddTaskForm members={members} userId={userId} defaultAssignee={defaultAssignee} onAdd={onAdd} />
              )}
            >
              {columnTasks.map((task, index) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  index={index}
                  assignee={members.find((m) => m._id === task.assignee)}
                  waitingFor={waitingFor(task)}
                  unlocks={unlocks(task)}
                  onEdit={onOpen}
                />
              ))}
            </Column>
          );
        })}
      </div>
    </DragDropContext>
  );
}
