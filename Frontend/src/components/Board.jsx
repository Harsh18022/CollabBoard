import { useState, useEffect, useCallback } from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import { useNavigate, useParams, Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import socket from "../socket";
import Column from "./Column";
import Logo from "./Logo";
import TaskCard from "./TaskCard";
import MembersBar from "./boards/MembersBar";
import TaskDialog from "./boards/TaskDialog";

const COLUMNS = [
  { id: "todo", title: "To do", tint: "#E4ECFF", empty: "Add the first task above." },
  { id: "in-progress", title: "In progress", tint: "#D3E1FF", empty: "Drag a task here when you start it." },
  { id: "done", title: "Done", tint: "#D3F4E2", empty: "Finished tasks land here." },
];

export default function Board() {
  const { boardId } = useParams();
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const loadBoard = useCallback(
    () => API.get(`/boards/${boardId}`).then((res) => setBoard(res.data)),
    [boardId]
  );
  const loadTasks = useCallback(
    () =>
      API.get(`/tasks/board/${boardId}`).then((res) =>
        // A finished task stays finished even if one it waited for is reopened
        setTasks(res.data.map((t) => ({ ...t, isLocked: t.isLocked && t.status !== "done" })))
      ),
    [boardId]
  );

  useEffect(() => {
    Promise.all([loadBoard(), loadTasks()]).catch((err) => {
      if (err.response?.status === 401) logout();
      else setLoadError(err.response?.data?.message || "Check your connection, then reload the page.");
    });
  }, [loadBoard, loadTasks, logout]);

  useEffect(() => {
    const refresh = () => loadTasks().catch((err) => console.error("Failed to refresh tasks", err));
    // A dropped connection leaves the room, so join again and catch up
    const rejoin = () => {
      socket.emit("joinBoard", boardId);
      refresh();
    };
    if (socket.connected) socket.emit("joinBoard", boardId);
    socket.on("connect", rejoin);
    socket.on("taskUpdated", refresh);
    return () => {
      socket.off("connect", rejoin);
      socket.off("taskUpdated", refresh);
    };
  }, [boardId, loadTasks]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;
    setError("");
    setAdding(true);
    try {
      await API.post("/tasks", { title, boardId });
      setNewTaskTitle("");
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't add the task. Try again.");
    } finally {
      setAdding(false);
    }
  };

  const handleDragEnd = async ({ source, destination, draggableId }) => {
    if (!destination || source.droppableId === destination.droppableId) return;
    const status = destination.droppableId;
    setError("");
    // Move the card right away; the reload brings back the new lock states
    setTasks((list) => list.map((t) => (t._id === draggableId ? { ...t, status } : t)));
    try {
      await API.put(`/tasks/${draggableId}`, { status });
      await loadTasks();
    } catch (err) {
      setTasks((list) => list.map((t) => (t._id === draggableId ? { ...t, status: source.droppableId } : t)));
      setError(err.response?.data?.message || "Couldn't move the task. Try again.");
    }
  };

  const handleSaveTask = async (id, changes) => {
    await API.put(`/tasks/${id}`, changes);
    await loadTasks();
  };

  const handleDeleteTask = async (id) => {
    await API.delete(`/tasks/${id}`);
    await loadTasks();
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const editingTask = tasks.find((t) => t._id === editingId);
  const waitingFor = (task) =>
    task.isLocked ? tasks.filter((t) => task.dependsOn.includes(t._id) && t.status !== "done") : [];
  const unlocks = (task) =>
    task.status === "done" ? 0 : tasks.filter((t) => t.dependsOn.includes(task._id) && t.status !== "done").length;

  return (
    <div className="brand-page min-h-dvh bg-brand-wash font-brand text-brand-ink">
      <div className="mx-auto max-w-[1320px] p-3 pb-12 sm:p-6 sm:pb-16">
        <header className="brand-panel rounded-[2rem] px-5 py-6 text-white sm:rounded-[2.5rem] sm:px-9 sm:py-8">
          <div className="flex items-center justify-between gap-4">
            <Logo />
            <button type="button" onClick={handleLogout} className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold hover:bg-white/25 focus-visible:outline-white">
              Log out
            </button>
          </div>
          <Link to="/boards" className="mt-7 inline-flex items-center gap-1.5 rounded-md text-sm font-bold text-blue-50 hover:underline focus-visible:outline-white">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            All boards
          </Link>
          {board && (
            <>
              <h1 className="mt-1.5 text-3xl font-bold wrap-anywhere lg:text-4xl">{board.title}</h1>
              <MembersBar board={board} user={user} onInvited={() => loadBoard().catch(() => {})} />
            </>
          )}
        </header>

        <main className="mt-6">
          {error && <p role="alert" className="mb-5 rounded-xl bg-red-100 px-4 py-3 font-semibold text-red-800">{error}</p>}

          {loadError && (
            <div role="alert" className="py-24 text-center">
              <p className="text-lg font-bold">This board didn't open</p>
              <p className="mt-1 font-medium text-brand-muted">{loadError}</p>
            </div>
          )}

          {!board && !loadError && <p role="status" className="py-24 text-center font-semibold text-brand-muted">Loading the board…</p>}

          {board && !loadError && (
            <DragDropContext onDragEnd={handleDragEnd}>
              {/* A white slab with a blue edge, like the board on the sign-in page */}
              <div className="rounded-[2rem] bg-white p-3 shadow-[0_10px_0_#5B8CFF,0_34px_50px_-24px_rgb(33_68_184/0.55)] sm:p-4">
                <div className="flex gap-3 overflow-x-auto rounded-3xl sm:gap-4 lg:grid lg:grid-cols-3 lg:overflow-visible">
                  {COLUMNS.map((column) => {
                    const columnTasks = tasks.filter((t) => t.status === column.id);
                    return (
                      <Column
                        key={column.id}
                        column={column}
                        count={columnTasks.length}
                        header={
                          column.id === "todo" && (
                            <form onSubmit={handleAddTask} className="mb-3 flex gap-2 rounded-2xl bg-white p-1.5 focus-within:ring-3 focus-within:ring-brand-blue">
                              <input
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                placeholder="What needs to get done?"
                                aria-label="New task"
                                className="min-w-0 flex-1 bg-transparent px-2.5 py-1.5 font-medium placeholder:text-brand-muted focus:outline-none"
                              />
                              <button type="submit" disabled={adding} className="shrink-0 rounded-xl bg-brand-blue px-4 py-1.5 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-75">
                                Add
                              </button>
                            </form>
                          )
                        }
                      >
                        {columnTasks.map((task, index) => (
                          <TaskCard
                            key={task._id}
                            task={task}
                            index={index}
                            waitingFor={waitingFor(task)}
                            unlocks={unlocks(task)}
                            onEdit={setEditingId}
                          />
                        ))}
                      </Column>
                    );
                  })}
                </div>
              </div>
            </DragDropContext>
          )}
        </main>
      </div>

      {editingTask && (
        <TaskDialog
          key={editingTask._id}
          task={editingTask}
          tasks={tasks}
          columns={COLUMNS}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}
