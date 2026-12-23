import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { Field, FormError, SubmitButton } from "./auth/FormParts";

export default function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      await API.post("/auth/register", formData, { retry: true });
      navigate("/login", { state: { newAccountEmail: formData.email } });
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
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormError>{error}</FormError>
        <Field
          label="Name"
          icon="user"
          name="name"
          autoComplete="name"
          placeholder="What your team calls you"
          value={formData.name}
          onChange={handleChange}
        />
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
          autoComplete="new-password"
          placeholder="Choose a password"
          value={formData.password}
          onChange={handleChange}
        />
        <div className="pt-2">
          <SubmitButton pending={pending} pendingText="Signing up…">Sign up</SubmitButton>
        </div>
      </form>

      <p className="mt-6 text-center text-sm font-medium">
        Already have an account?{" "}
        <Link to="/login" className="font-bold text-brand-blue underline underline-offset-2">Sign in</Link>
      </p>
    </>
  );
}
