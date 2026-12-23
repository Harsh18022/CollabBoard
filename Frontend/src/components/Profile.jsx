import { useCallback, useEffect, useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import BackLink from "./BackLink";
import HeaderBar from "./HeaderBar";
import DetailsForm from "./profile/DetailsForm";
import PasswordForm from "./profile/PasswordForm";
import PhotoSection from "./profile/PhotoSection";

export default function Profile() {
  const { updateUser, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      API.get("/users/me")
        .then(({ data }) => setProfile(data))
        .catch((err) => (err.response?.status === 401 ? logout() : setFailed(true))),
    [logout]
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (next) => {
    setProfile(next);
    updateUser({ name: next.name, photo: next.photo });
  };

  return (
    <div className="brand-page min-h-dvh bg-brand-wash font-brand text-brand-ink">
      <div className="mx-auto max-w-[1080px] p-3 pb-12 sm:p-6 sm:pb-16">
        <header className="brand-panel rounded-[2rem] px-5 py-6 text-white sm:rounded-[2.5rem] sm:px-9 sm:py-8">
          <HeaderBar />
          <BackLink />
          <h1 className="mt-1.5 text-3xl font-bold lg:text-4xl">Your profile</h1>
        </header>

        <main className="mt-6">
          {!profile && !failed && <p role="status" className="py-24 text-center font-semibold text-brand-muted">Loading your profile…</p>}
          {failed && !profile && (
            <div role="alert" className="py-24 text-center">
              <p className="text-lg font-bold">Your profile didn't load</p>
              <button
                type="button"
                onClick={() => {
                  setFailed(false);
                  load();
                }}
                className="mt-4 rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep"
              >
                Try again
              </button>
            </div>
          )}
          {profile && (
            <div className="grid items-start gap-5 md:grid-cols-[300px_minmax(0,1fr)]">
              <PhotoSection profile={profile} onChange={handleChange} />
              <div className="space-y-5">
                <DetailsForm profile={profile} onChange={handleChange} />
                <PasswordForm />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
