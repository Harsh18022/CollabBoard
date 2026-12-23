import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import API from "../../api/axios";
import Logo from "../Logo";
import CollabScene from "./CollabScene";

const COPY = {
  "/login": {
    title: "Welcome back!",
    text: "Your team is on the board. Pick up where you left off, together.",
  },
  "/register": {
    title: "Join your team",
    text: "Share a board, invite people by email, and watch every change happen live.",
  },
};

const tabClass = ({ isActive }) =>
  `relative rounded-md px-1 pb-2 transition-colors after:absolute after:inset-x-1 after:bottom-0 after:h-[3px] after:rounded-full ${
    isActive
      ? "text-lg font-bold text-brand-ink after:bg-brand-blue"
      : "text-base font-semibold text-brand-muted after:bg-transparent hover:text-brand-ink"
  }`;

export default function AuthLayout() {
  const { pathname } = useLocation();
  const copy = COPY[pathname] ?? COPY["/login"];

  // Starts a sleeping server while the person is still typing
  useEffect(() => {
    API.get("/health", { repeated: true }).catch(() => {});
  }, []);

  return (
    <div className="brand-page min-h-dvh bg-brand-wash font-brand text-brand-ink lg:grid lg:place-items-center lg:p-8">
      <main className="auth-shell brand-panel relative w-full overflow-hidden lg:grid lg:min-h-[660px] lg:max-w-[1160px] lg:grid-cols-2 lg:rounded-[3.5rem]">
        <section className="relative flex flex-col items-center px-6 pt-7 pb-8 text-center text-white lg:px-10 lg:py-10">
          <Logo />

          <h1 className="mt-5 text-3xl font-bold lg:mt-8 lg:text-4xl">{copy.title}</h1>
          <p className="mt-2 max-w-[36ch] text-base font-medium text-blue-50 lg:mt-3">{copy.text}</p>

          <CollabScene className="mt-3 w-full max-w-[240px] sm:max-w-[340px] lg:my-auto lg:max-w-[460px]" />

          <p className="hidden text-sm font-medium text-blue-100 lg:block">
            © {new Date().getFullYear()} CollabBoard
          </p>
          <span className="auth-notch hidden lg:block" aria-hidden="true" />
        </section>

        <section className="relative flex items-center justify-center rounded-t-[2.5rem] bg-white px-5 py-9 lg:rounded-none lg:rounded-tl-[3.5rem] lg:px-10">
          <div className="auth-card w-full max-w-[400px] rounded-3xl bg-brand-tab">
            <nav aria-label="Account" className="flex items-end justify-center gap-7 pt-6 pb-4">
              <NavLink to="/login" className={tabClass}>Sign in</NavLink>
              <NavLink to="/register" className={tabClass}>Sign up</NavLink>
            </nav>
            <div className="auth-card-body rounded-3xl bg-brand-card px-6 py-8 sm:px-9">
              <Outlet />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
