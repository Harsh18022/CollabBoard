import { useState } from "react";
import API from "../../api/axios";
import { pickFor } from "../../utils/pickFor";

const COLORS = ["#BFD6FF", "#FFC44D", "#FF9DB0", "#8FE3B5"];

export default function MembersBar({ board, user, onInvited }) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }
  const isOwner = board.owner === user.id;
  const waiting = board.pendingInvites?.length ?? 0;

  const handleInvite = async (e) => {
    e.preventDefault();
    const address = email.trim();
    if (!address) return;
    setMessage(null);
    setPending(true);
    try {
      await API.post(`/boards/${board._id}/members`, { email: address });
      setMessage({ ok: true, text: `Invite sent to ${address}. They'll join once they accept.` });
      setEmail("");
      onInvited();
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.message || "Couldn't send the invite. Try again." });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <ul aria-label="Members" className="flex flex-wrap gap-2">
          {board.members.map((m) => (
            <li key={m._id} className="flex items-center gap-2 rounded-full bg-white/15 py-1 pr-3.5 pl-1 text-sm font-bold">
              <span aria-hidden="true" className="grid size-7 place-items-center rounded-full text-brand-ink" style={{ background: pickFor(m._id, COLORS) }}>
                {m.name.charAt(0).toUpperCase()}
              </span>
              {m._id === user.id ? `${m.name} (you)` : m.name}
            </li>
          ))}
        </ul>
        {waiting > 0 && (
          <p className="mt-2.5 text-sm font-semibold text-blue-50">
            {waiting} {waiting === 1 ? "invite" : "invites"} waiting for a reply
          </p>
        )}
      </div>

      {isOwner && (
        <div className="w-full max-w-md shrink-0">
          <form onSubmit={handleInvite} className="flex gap-2 rounded-2xl bg-white p-1.5 focus-within:ring-4 focus-within:ring-[#FFC44D]">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Teammate's email"
              aria-label="Invite a teammate by email"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 font-medium text-brand-ink placeholder:text-brand-muted focus:outline-none"
            />
            <button type="submit" disabled={pending} className="shrink-0 rounded-xl bg-brand-blue px-4 py-2 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-75">
              {pending ? "Inviting…" : "Invite"}
            </button>
          </form>
          {message && (
            <p role={message.ok ? "status" : "alert"} className={`mt-2 rounded-xl px-4 py-2 text-sm font-semibold wrap-anywhere ${message.ok ? "bg-green-100 text-green-900" : "bg-red-100 text-red-800"}`}>
              {message.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
