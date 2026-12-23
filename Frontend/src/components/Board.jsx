import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import useBoard from "../hooks/useBoard";
import useBoardChat from "../hooks/useBoardChat";
import { filterTasks, hasFilters, NO_FILTERS } from "../utils/filterTasks";
import { MembersContext } from "../context/MembersContext";
import BackLink from "./BackLink";
import HeaderBar from "./HeaderBar";
import BoardToolbar from "./boards/BoardToolbar";
import CalendarView from "./boards/CalendarView";
import KanbanView from "./boards/KanbanView";
import MembersBar from "./boards/MembersBar";
import PlanDialog from "./boards/PlanDialog";
import TaskDialog from "./boards/TaskDialog";
import ChatView from "./chat/ChatView";
import ActivityView from "./panel/ActivityView";
import SidePanel, { UnreadBadge } from "./panel/SidePanel";

const NO_MEMBERS = [];

export default function Board() {
  const { boardId } = useParams();
  const { user } = useAuth();
  const { board, tasks, setTasks, online, loadError, loadBoard, loadTasks } = useBoard(boardId);
  const [error, setError] = useState("");
  const [openTaskId, setOpenTaskId] = useState(null);
  const [view, setView] = useState("board"); // board | calendar
  const [onlyMine, setOnlyMine] = useState(false);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [panel, setPanel] = useState(null); // null | chat | activity
  const [aiAvailable, setAiAvailable] = useState(false);
  const [planning, setPlanning] = useState(false);
  const chatButtonRef = useRef(null);
  const chat = useBoardChat(boardId, user.id, panel === "chat");

  // Without an AI key on the server the button simply isn't offered
  useEffect(() => {
    API.get("/ai")
      .then(({ data }) => setAiAvailable(data.available))
      .catch(() => {});
  }, []);

  const showPanel = (next) => {
    if (panel === "chat") chat.markRead();
    setPanel(next);
    // The button is back on screen after this render
    if (!next) requestAnimationFrame(() => chatButtonRef.current?.focus());
  };

  // Resolves to true when the task was added, so the form knows to clear itself
  const handleAddTask = async (task) => {
    setError("");
    try {
      await API.post("/tasks", { ...task, boardId });
      await loadTasks();
      setFilters(NO_FILTERS); // a filter could hide the task that was just added
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't add the task. Try again.");
      return false;
    }
  };

  const handleAddPlan = async (planned) => {
    await API.post("/tasks/bulk", { boardId, tasks: planned });
    await loadTasks();
    setFilters(NO_FILTERS);
    setOnlyMine(false);
  };

  const handleMoveTask = async (id, status) => {
    const previous = tasks.find((t) => t._id === id).status;
    const place = (to) => setTasks((list) => list.map((t) => (t._id === id ? { ...t, status: to } : t)));
    setError("");
    place(status); // move the card right away; the reload brings back the new lock states
    try {
      await API.put(`/tasks/${id}`, { status });
      await loadTasks();
    } catch (err) {
      place(previous);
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

  const ready = board && !loadError;
  const openTask = tasks.find((t) => t._id === openTaskId);
  const myTasks = tasks.filter((t) => t.assignee === user.id);
  const inScope = onlyMine ? myTasks : tasks;
  const visibleTasks = filterTasks(inScope, filters);
  const emptyText = hasFilters(filters) ? "No matching tasks here." : onlyMine ? "None of your tasks are here." : "";

  return (
    <MembersContext value={board?.members ?? NO_MEMBERS}>
      <div className={`brand-page min-h-dvh bg-brand-wash font-brand text-brand-ink ${panel ? "xl:pr-[376px]" : ""}`}>
        <div className="mx-auto max-w-[1320px] p-3 pb-28 sm:p-6 sm:pb-28">
          <header className="brand-panel rounded-[2rem] px-5 py-6 text-white sm:rounded-[2.5rem] sm:px-9 sm:py-8">
            <HeaderBar />
            <BackLink />
            {ready && (
              <>
                <h1 className="mt-1.5 text-3xl font-bold wrap-anywhere lg:text-4xl">{board.title}</h1>
                <MembersBar board={board} user={user} online={online} onInvited={() => loadBoard().catch(() => {})} />
              </>
            )}
          </header>

          <main className="mt-6">
            {error && <p role="alert" className="mb-5 rounded-xl bg-red-100 px-4 py-3 font-semibold text-red-800">{error}</p>}

            {loadError && (
              <div role="alert" className="py-24 text-center">
                <p className="text-lg font-bold">{loadError.title}</p>
                <p className="mt-1 font-medium text-brand-muted">{loadError.text}</p>
              </div>
            )}

            {!board && !loadError && <p role="status" className="py-24 text-center font-semibold text-brand-muted">Loading the board…</p>}

            {ready && (
              <>
                <BoardToolbar
                  view={view}
                  onView={setView}
                  onlyMine={onlyMine}
                  onOnlyMine={setOnlyMine}
                  myCount={myTasks.filter((t) => t.status !== "done").length}
                  filters={filters}
                  onFilters={setFilters}
                  shown={visibleTasks.length}
                  total={inScope.length}
                  onActivity={() => showPanel("activity")}
                  onPlan={aiAvailable ? () => setPlanning(true) : undefined}
                />
                {/* A white slab with a blue edge, like the board on the sign-in page */}
                <div className="rounded-[2rem] bg-white p-3 shadow-[0_10px_0_#5B8CFF,0_34px_50px_-24px_rgb(33_68_184/0.55)] sm:p-4">
                  {view === "calendar" ? (
                    <CalendarView tasks={visibleTasks} onOpen={setOpenTaskId} />
                  ) : (
                    <KanbanView
                      tasks={visibleTasks}
                      allTasks={tasks}
                      members={board.members}
                      userId={user.id}
                      emptyText={emptyText}
                      defaultAssignee={onlyMine ? user.id : ""}
                      onAdd={handleAddTask}
                      onMove={handleMoveTask}
                      onOpen={setOpenTaskId}
                    />
                  )}
                </div>
              </>
            )}
          </main>
        </div>

        {ready && panel && (
          <SidePanel tab={panel} unread={chat.unread} onTab={showPanel} onClose={() => showPanel(null)}>
            {panel === "chat" ? (
              <ChatView chat={chat} userId={user.id} />
            ) : (
              <ActivityView boardId={boardId} tasks={tasks} onOpenTask={setOpenTaskId} />
            )}
          </SidePanel>
        )}

        {ready && !panel && (
          <button
            ref={chatButtonRef}
            type="button"
            onClick={() => showPanel("chat")}
            className="fixed right-4 bottom-4 z-10 flex items-center gap-2.5 rounded-2xl bg-brand-ink px-5 py-3.5 font-bold text-white shadow-[0_14px_28px_-10px_rgb(20_18_122/0.7)] hover:bg-brand-blue-deep sm:right-6 sm:bottom-6"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
              <path d="M8 10h8M8 13h5" />
            </svg>
            Chat
            {chat.unread > 0 && <UnreadBadge count={chat.unread} />}
          </button>
        )}

        {ready && planning && (
          <PlanDialog
            boardId={boardId}
            members={board.members}
            userId={user.id}
            onAdd={handleAddPlan}
            onClose={() => setPlanning(false)}
          />
        )}

        {ready && openTask && (
          <TaskDialog
            key={openTask._id}
            task={openTask}
            tasks={tasks}
            members={board.members}
            userId={user.id}
            onSave={handleSaveTask}
            onDelete={handleDeleteTask}
            onClose={() => setOpenTaskId(null)}
          />
        )}
      </div>
    </MembersContext>
  );
}
