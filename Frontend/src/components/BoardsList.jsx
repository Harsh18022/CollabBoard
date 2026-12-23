import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CollabScene from "./auth/CollabScene";
import BoardCard from "./boards/BoardCard";
import DeleteBoardDialog from "./boards/DeleteBoardDialog";
import Logo from "./Logo";

function BoardGroup({ title, boards, onDelete }) {
  if (boards.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {boards.map((board) => (
          <BoardCard key={board._id} board={board} onDelete={onDelete} />
        ))}
      </ul>
    </section>
  );
}

export default function BoardsList() {
  const [boards, setBoards] = useState([]);
  const [invites, setInvites] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [attempt, setAttempt] = useState(0);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [boardToDelete, setBoardToDelete] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    Promise.all([API.get("/boards"), API.get("/boards/invites/pending")])
      .then(([boardsRes, invitesRes]) => {
        if (!active) return;
        setBoards(boardsRes.data);
        setInvites(invitesRes.data);
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        // Session expired: ProtectedRoute sends the user to sign in
        if (err.response?.status === 401) logout();
        else setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt, logout]);

  const retry = () => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  };

  const handleInvite = async (invite, action) => {
    setError("");
    try {
      const res = await API.post(`/boards/${invite._id}/invites/${action}`);
      setInvites((list) => list.filter((i) => i._id !== invite._id));
      if (action === "accept") setBoards((list) => [...list, res.data.board]);
    } catch (err) {
      setError(err.response?.data?.message || `Couldn't ${action} the invite. Try again.`);
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    const title = newBoardTitle.trim();
    if (!title) return;
    setError("");
    setCreating(true);
    try {
      const res = await API.post("/boards", { title });
      setNewBoardTitle("");
      setBoards((list) => [...list, res.data]);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't create the board. Try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteBoard = async (board) => {
    await API.delete(`/boards/${board._id}`);
    setBoards((list) => list.filter((b) => b._id !== board._id));
    setBoardToDelete(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const ownBoards = boards.filter((b) => b.owner === user.id);
  const sharedBoards = boards.filter((b) => b.owner !== user.id);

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

          <div className="mt-8 flex flex-col gap-6 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-bold wrap-anywhere lg:text-4xl">Welcome back, {user.name}!</h1>
              <p className="mt-2 max-w-[48ch] font-medium text-blue-50">
                Open a board to see what your team is working on.
              </p>
            </div>
            <form onSubmit={handleCreateBoard} className="flex w-full max-w-lg gap-2 rounded-2xl bg-white p-1.5 focus-within:ring-4 focus-within:ring-[#FFC44D]">
              <input
                value={newBoardTitle}
                onChange={(e) => setNewBoardTitle(e.target.value)}
                placeholder="Board name"
                aria-label="New board name"
                className="min-w-0 flex-1 bg-transparent px-3 py-2 font-medium text-brand-ink placeholder:text-brand-muted focus:outline-none"
              />
              <button type="submit" disabled={creating} className="shrink-0 rounded-xl bg-brand-blue px-4 py-2 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-75 sm:px-5">
                {creating ? "Creating…" : "Create board"}
              </button>
            </form>
          </div>
        </header>

        <main className="sm:px-3">
          {error && <p role="alert" className="mt-6 rounded-xl bg-red-100 px-4 py-3 font-semibold text-red-800">{error}</p>}

          {status === "loading" && <p role="status" className="py-24 text-center font-semibold text-brand-muted">Loading your boards…</p>}

          {status === "error" && (
            <div role="alert" className="py-24 text-center">
              <p className="text-lg font-bold">Your boards didn't load</p>
              <p className="mt-1 font-medium text-brand-muted">Check your connection, then try again.</p>
              <button type="button" onClick={retry} className="mt-5 rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep">
                Try again
              </button>
            </div>
          )}

          {status === "ready" && (
            <>
              {invites.length > 0 && (
                <section className="mt-10">
                  <h2 className="text-xl font-bold">Invites for you</h2>
                  <ul className="mt-4 divide-y divide-brand-card rounded-3xl bg-white px-5">
                    {invites.map((invite) => (
                      <li key={invite._id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                        <p className="min-w-0 font-medium wrap-anywhere">
                          <span className="font-bold">{invite.owner?.name ?? "Someone"}</span> invited you to{" "}
                          <span className="font-bold">{invite.title}</span>
                        </p>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleInvite(invite, "accept")} className="rounded-xl bg-brand-blue px-4 py-2 text-sm font-bold text-white hover:bg-brand-blue-deep">
                            Accept
                          </button>
                          <button type="button" onClick={() => handleInvite(invite, "decline")} className="rounded-xl px-4 py-2 text-sm font-bold text-brand-muted hover:bg-brand-card hover:text-brand-ink">
                            Decline
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <BoardGroup title="Your boards" boards={ownBoards} onDelete={setBoardToDelete} />
              <BoardGroup title="Shared with you" boards={sharedBoards} />

              {boards.length === 0 && (
                <section className="mt-8 flex flex-col items-center rounded-[2rem] bg-white px-6 py-10 text-center">
                  <CollabScene className="w-full max-w-[360px]" linkColor="#2160E8" />
                  <h2 className="mt-4 text-2xl font-bold">Start your first board</h2>
                  <p className="mt-2 max-w-[44ch] font-medium text-brand-muted">
                    Name it above, then open it to add tasks and invite your team by email.
                  </p>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {boardToDelete && (
        <DeleteBoardDialog board={boardToDelete} onConfirm={handleDeleteBoard} onClose={() => setBoardToDelete(null)} />
      )}
    </div>
  );
}
