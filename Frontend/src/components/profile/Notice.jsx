// Result of a form: { ok, text } or null
export default function Notice({ notice }) {
  if (!notice) return null;
  return (
    <p
      role={notice.ok ? "status" : "alert"}
      className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${notice.ok ? "bg-green-100 text-green-900" : "bg-red-100 text-red-800"}`}
    >
      {notice.text}
    </p>
  );
}
