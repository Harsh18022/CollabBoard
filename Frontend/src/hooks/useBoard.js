import { useCallback, useEffect, useState } from "react";
import API from "../api/axios";
import socket from "../socket";
import { useAuth } from "../context/AuthContext";

// A board, its tasks and who is online, kept up to date over the live connection
export default function useBoard(boardId) {
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [online, setOnline] = useState([]); // ids of members who have this board open
  const [loadError, setLoadError] = useState(null); // { title, text }
  const { logout } = useAuth();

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
      else {
        setLoadError({
          title: "This board didn't open",
          text: err.response?.data?.message || "Check your connection, then reload the page.",
        });
      }
    });
  }, [loadBoard, loadTasks, logout]);

  useEffect(() => {
    const refreshTasks = () => loadTasks().catch((err) => console.error("Failed to refresh tasks", err));
    const refreshBoard = () => loadBoard().catch((err) => console.error("Failed to refresh board", err));
    const handlers = {
      // Also runs after a dropped connection comes back: join again, then catch up
      connect: () => socket.emit("joinBoard", boardId),
      boardJoined: () => {
        refreshTasks();
        refreshBoard();
      },
      boardUpdated: refreshBoard,
      taskUpdated: refreshTasks,
      presence: (presence) => {
        if (presence.boardId === boardId) setOnline(presence.online);
      },
      disconnect: () => setOnline([]),
      noAccess: (id) => {
        if (id !== boardId) return;
        setLoadError({
          title: "You can't see this board any more",
          text: "It was deleted, or you're no longer one of its members.",
        });
      },
    };
    for (const [event, handler] of Object.entries(handlers)) socket.on(event, handler);
    socket.connect();
    return () => {
      for (const [event, handler] of Object.entries(handlers)) socket.off(event, handler);
      socket.disconnect();
    };
  }, [boardId, loadBoard, loadTasks]);

  return { board, tasks, setTasks, online, loadError, loadBoard, loadTasks };
}
