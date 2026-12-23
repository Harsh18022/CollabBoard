import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import Logo from "./Logo";

// Top row of the blue header: logo, your profile and log out
export default function HeaderBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <Logo />
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to="/profile"
          aria-label="Your profile"
          className="flex min-w-0 items-center gap-2 rounded-xl p-1.5 text-sm font-bold hover:bg-white/15 focus-visible:outline-white sm:pr-3"
        >
          <Avatar person={{ _id: user.id, name: user.name, photo: user.photo }} />
          <span className="hidden max-w-40 truncate sm:inline">{user.name}</span>
        </Link>
        <button type="button" onClick={handleLogout} className="shrink-0 rounded-xl bg-white/15 px-4 py-2 text-sm font-bold hover:bg-white/25 focus-visible:outline-white">
          Log out
        </button>
      </div>
    </div>
  );
}
