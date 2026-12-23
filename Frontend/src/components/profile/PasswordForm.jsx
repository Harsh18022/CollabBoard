import { useState } from "react";
import API from "../../api/axios";
import { Field, SubmitButton } from "../auth/FormParts";
import Notice from "./Notice";

const EMPTY = { currentPassword: "", newPassword: "" };

export default function PasswordForm() {
  const [form, setForm] = useState(EMPTY);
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
      await API.put("/users/me/password", form);
      setForm(EMPTY);
      setNotice({ ok: true, text: "Password changed" });
    } catch (err) {
      setNotice({ ok: false, text: err.response?.data?.message || "Couldn't change your password. Try again." });
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[2rem] bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold">Password</h2>
      <Field label="Current password" icon="lock" type="password" name="currentPassword" autoComplete="current-password" value={form.currentPassword} onChange={handleChange} />
      <Field label="New password" icon="lock" type="password" name="newPassword" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" value={form.newPassword} onChange={handleChange} />
      <Notice notice={notice} />
      <div className="sm:max-w-56"><SubmitButton pending={pending} pendingText="Changing…">Change password</SubmitButton></div>
    </form>
  );
}
