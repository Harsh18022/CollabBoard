import { Link } from "react-router-dom";
import Avatar from "../Avatar";
import Modal from "../Modal";

export default function MemberCard({ member, isYou, isOwner, online, onClose }) {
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
        <div className="mt-6 flex gap-3">
          {isYou && (
            <Link to="/profile" className="rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep">
              Edit profile
            </Link>
          )}
          <button type="button" onClick={onClose} className="rounded-xl px-5 py-2.5 font-bold hover:bg-brand-card">Close</button>
        </div>
      </div>
    </Modal>
  );
}
