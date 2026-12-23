import { useRef, useState } from "react";
import API from "../../api/axios";
import { toProfilePhoto } from "../../utils/photo";
import Avatar from "../Avatar";
import Notice from "./Notice";

export default function PhotoSection({ profile, onChange }) {
  const inputRef = useRef(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  const run = async (action, success, failure) => {
    setNotice(null);
    setPending(true);
    try {
      const { data } = await action();
      onChange(data);
      setNotice({ ok: true, text: success });
    } catch (err) {
      setNotice({ ok: false, text: err.response?.data?.message || failure });
    } finally {
      setPending(false);
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;
    let photo;
    try {
      photo = await toProfilePhoto(file);
    } catch {
      setNotice({ ok: false, text: "That file can't be used as a photo. Try a JPG or PNG." });
      return;
    }
    run(
      () => API.put("/users/me/photo", photo, { headers: { "Content-Type": "image/jpeg" } }),
      "Photo saved",
      "Couldn't save the photo. Try again."
    );
  };

  return (
    <section aria-labelledby="photo-title" className="flex flex-col items-center rounded-[2rem] bg-white p-6 text-center">
      <h2 id="photo-title" className="sr-only">Photo</h2>
      <Avatar person={{ _id: profile.id, name: profile.name, photo: profile.photo }} size="large" />
      <p className="mt-4 text-xl font-bold wrap-anywhere">{profile.name}</p>
      {profile.role && <p className="font-semibold text-brand-blue wrap-anywhere">{profile.role}</p>}
      <p className="mt-1 text-sm font-medium wrap-anywhere text-brand-muted">{profile.email}</p>

      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" aria-label="Choose a photo" />
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" disabled={pending} onClick={() => inputRef.current.click()} className="rounded-xl bg-brand-blue px-5 py-2.5 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-75">
          {pending ? "Saving…" : profile.photo ? "Change photo" : "Add photo"}
        </button>
        {profile.photo && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => API.delete("/users/me/photo"), "Photo removed", "Couldn't remove the photo. Try again.")}
            className="rounded-xl px-4 py-2.5 font-bold text-red-700 hover:bg-red-100 disabled:opacity-75"
          >
            Remove photo
          </button>
        )}
      </div>
      <div className="mt-4 w-full"><Notice notice={notice} /></div>
      <p className="mt-2 text-sm font-medium text-brand-muted">People on your boards can see your photo, name, role and bio.</p>
    </section>
  );
}
