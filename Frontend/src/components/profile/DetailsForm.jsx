import { useId, useState } from "react";
import API from "../../api/axios";
import { Field, SubmitButton } from "../auth/FormParts";
import Notice from "./Notice";

const BIO_LIMIT = 300;

export default function DetailsForm({ profile, onChange }) {
  const bioId = useId();
  const [form, setForm] = useState({ name: profile.name, role: profile.role, bio: profile.bio });
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleChange = (e) => {
    setNotice(null);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice(null);
    setPending(true);
    try {
      const { data } = await API.put("/users/me", form);
      onChange(data);
      setForm({ name: data.name, role: data.role, bio: data.bio });
      setNotice({ ok: true, text: "Profile saved" });
    } catch (err) {
      setNotice({ ok: false, text: err.response?.data?.message || "Couldn't save your profile. Try again." });
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[2rem] bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold">About you</h2>
      <Field label="Name" icon="user" name="name" autoComplete="name" maxLength={60} value={form.name} onChange={handleChange} />
      <Field label="Role" icon="role" name="role" required={false} maxLength={60} placeholder="Designer, developer, event lead" value={form.role} onChange={handleChange} />
      <div>
        <div className="flex justify-between text-sm font-bold">
          <label htmlFor={bioId} className="text-brand-blue">Bio</label>
          <span className="text-brand-muted">{form.bio.length} of {BIO_LIMIT}</span>
        </div>
        <textarea
          id={bioId}
          name="bio"
          value={form.bio}
          onChange={handleChange}
          maxLength={BIO_LIMIT}
          rows={3}
          placeholder="What do you work on, and what should people ask you about?"
          className="mt-2 w-full resize-none rounded-xl border-2 border-brand-line px-3 py-2.5 font-medium placeholder:text-brand-muted"
        />
      </div>
      <Notice notice={notice} />
      <div className="sm:max-w-48"><SubmitButton pending={pending} pendingText="Saving…">Save profile</SubmitButton></div>
    </form>
  );
}
