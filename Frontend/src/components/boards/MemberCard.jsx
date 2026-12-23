import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Avatar from "../Avatar";
import Modal from "../Modal";

export default function MemberCard({ member, boardId, isYou, isOwner, canRemove, online, onClose }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const canLeave = isYou && !isOwner;

  const handleRemove = async () => {
    setError("");
    setPending(true);
    try {
      await API.delete(`/boards/${boardId}/members/${member._id}`);
      if (isYou) navigate("/boards");
      else onClose();
    } catch (err) {
      setError(err.response?.data?.message || "That didn't work. Check your connection and try again.");
      setPending(false);
    }
  };

  return (
    <Modal titleId="member-name" onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <Avatar person={member} online={online} size="large" />
        <h2 id="member-name" className="mt-4 text-2xl font-bold wrap-anywhere">{member.name}</h2>
        {member.role && <p className="text-lg font-semibold text-brand-blue wrap-anywhere">{member.role}</p>}
        <p className="mt-1 text-sm font-semibold text-brand-muted">
          {isOwner ? "Owner of this board" : "Member of this board"}, {online ? "online now" : "not here right now"}
        </p>
        {member.bio && <p className="mt-4 font-medium wrap-anywhere whitespace-pre-wrap">{member.bio}</p>}

        {error && <p role="alert" className="mt-5 w-full rounded-xl bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-800">{error}</p>}

        {confirming ? (
          <div className="mt-6 w-full rounded-2xl bg-red-50 p-4">
            <p className="font-bold wrap-anywhere">{isYou ? "Leave this board?" : `Remove ${member.name} from this board?`}</p>
            <p className="mt-1 text-sm font-medium text-brand-muted">
              {isYou
                ? "Your tasks will have no one assigned. You'll need a new invite to come back."
                : "They'll lose access right away and their tasks will have no one assigned."}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <button type="button" disabled={pending} onClick={handleRemove} className="rounded-xl bg-red-700 px-5 py-2.5 font-bold text-white hover:bg-red-800 disabled:opacity-75">
                {isYou ? "Leave board" : "Remove"}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-xl px-5 py-2.5 font-bold hover:bg-red-100">
                {isYou ? "Stay" : "Keep"}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {isYou && (
              <Link to="/profile" className="rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep">
                Edit profile
              </Link>
            )}
            {(canRemove || canLeave) && (
              <button type="button" onClick={() => setConfirming(true)} className="rounded-xl px-5 py-2.5 font-bold text-red-700 hover:bg-red-100">
                {isYou ? "Leave board" : "Remove from board"}
              </button>
            )}
            <button type="button" onClick={onClose} className="rounded-xl px-5 py-2.5 font-bold hover:bg-brand-card">Close</button>
          </div>
        )}
      </div>
    </Modal>
  );
}
