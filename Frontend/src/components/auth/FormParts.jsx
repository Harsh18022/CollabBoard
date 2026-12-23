import { useId, useState } from "react";

const ICONS = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" />
    </>
  ),
  role: (
    <>
      <rect x="3" y="7.5" width="18" height="12" rx="2.5" />
      <path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3 12.5h18" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7.5l8 6 8-6" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" />
    </>
  ),
};

export function Field({ label, icon, type = "text", ...inputProps }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold text-brand-blue">{label}</label>
      <div className="flex items-center gap-3 border-b-2 border-brand-line transition-colors focus-within:border-brand-blue">
        <svg
          viewBox="0 0 24 24"
          className="size-5 shrink-0 text-brand-blue"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {ICONS[icon]}
        </svg>
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          required
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base font-medium text-brand-ink placeholder:text-brand-muted focus:outline-none"
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="rounded-md px-1.5 py-1 text-sm font-bold text-brand-muted hover:text-brand-ink"
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
}

export function SubmitButton({ pending, pendingText, children }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-brand-blue py-3 text-base font-bold text-white transition-colors hover:bg-brand-blue-deep disabled:cursor-wait disabled:opacity-75"
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-xl bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-800">
      {children}
    </p>
  );
}
