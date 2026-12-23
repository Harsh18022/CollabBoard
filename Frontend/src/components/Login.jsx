import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { Field, FormError, SubmitButton } from "./auth/FormParts";

export default function Login() {
  const navigate = useNavigate();
  const newAccountEmail = useLocation().state?.newAccountEmail;
  const [formData, setFormData] = useState({ email: newAccountEmail ?? "", password: "" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { login } = useAuth();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      const res = await API.post("/auth/login", formData, { retry: true });
      login(res.data.user, res.data.token);
      navigate("/boards");
    } catch (err) {
      setError(
        err.response
          ? err.response.data?.message || "Something went wrong"
          : "Can't reach the server. Check your connection and try again."
      );
      setPending(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        {newAccountEmail && !error && (
          <p role="status" className="rounded-xl bg-green-100 px-4 py-2.5 text-sm font-semibold text-green-900">
            Account created. Sign in to open your boards.
          </p>
        )}
        <FormError>{error}</FormError>
        <Field
          label="Email"
          icon="mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
        />
        <Field
          label="Password"
          icon="lock"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
        />
        <div className="pt-2">
          <SubmitButton pending={pending} pendingText="Signing in…">Sign in</SubmitButton>
        </div>
      </form>

      <p className="mt-7 text-center text-sm font-medium">
        Don't have an account?{" "}
        <Link to="/register" className="font-bold text-brand-blue underline underline-offset-2">Sign up</Link>
      </p>
    </>
  );
}
