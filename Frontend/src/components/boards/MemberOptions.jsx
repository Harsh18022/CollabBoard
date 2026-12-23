// Options for an "Assign to" select; the empty value means nobody
export default function MemberOptions({ members, userId }) {
  return (
    <>
      <option value="">No one</option>
      {members.map((m) => (
        <option key={m._id} value={m._id}>{m._id === userId ? `${m.name} (you)` : m.name}</option>
      ))}
    </>
  );
}
