import { useEffect, useRef, useState } from "react";

// Text box with a send button. Enter sends, Shift+Enter starts a new line.
export default function Composer({ label, placeholder, submitLabel, autoFocus = false, onSend }) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus) inputRef.current.focus();
  }, [autoFocus]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setError("");
    setSending(true);
    try {
      await onSend(text);
      setDraft("");
    } catch (err) {
      setError(err.response?.data?.message || "Not sent. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) handleSend(e);
  };

  return (
    <form onSubmit={handleSend}>
      {error && <p role="alert" className="mb-2 rounded-xl bg-red-100 px-3 py-2 text-sm font-semibold text-red-800">{error}</p>}
      <div className="flex items-end gap-2 rounded-2xl bg-brand-tab p-1.5 focus-within:ring-3 focus-within:ring-brand-blue">
        <textarea
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={2000}
          rows={1}
          placeholder={placeholder}
          aria-label={label}
          className="field-sizing-content max-h-32 min-w-0 flex-1 resize-none bg-transparent px-2.5 py-2 font-medium placeholder:text-brand-muted focus:outline-none"
        />
        <button type="submit" disabled={sending} className="shrink-0 rounded-xl bg-brand-blue px-4 py-2 font-bold text-white hover:bg-brand-blue-deep disabled:opacity-75">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
