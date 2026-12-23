import { useState } from "react";
import API from "../../api/axios";
import Avatar from "../Avatar";
import MemberCard from "./MemberCard";

export default function MembersBar({ board, user, online, onInvited }) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }
  const [openMemberId, setOpenMemberId] = useState(null);
  const openMember = board.members.find((m) => m._id === openMemberId);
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
            <li key={m._id}>
              <button
                type="button"
                onClick={() => setOpenMemberId(m._id)}
                className="flex items-center gap-2 rounded-full bg-white/15 py-1 pr-3.5 pl-1 text-sm font-bold hover:bg-white/25 focus-visible:outline-white"
              >
                <Avatar person={m} online={online.includes(m._id)} />
                {m._id === user.id ? `${m.name} (you)` : m.name}
                {online.includes(m._id) && <span className="sr-only">, online</span>}
              </button>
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

      {openMember && (
        <MemberCard
          member={openMember}
          isYou={openMember._id === user.id}
          boardId={board._id}
          isOwner={openMember._id === board.owner}
          canRemove={isOwner && openMember._id !== user.id}
          online={online.includes(openMember._id)}
          onClose={() => setOpenMemberId(null)}
        />
      )}
    </div>
  );
}
