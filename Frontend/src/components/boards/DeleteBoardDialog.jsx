import { useState } from "react";
import Modal from "../Modal";

export default function DeleteBoardDialog({ board, onConfirm, onClose }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setError("");
    setPending(true);
    try {
      await onConfirm(board);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't delete the board. Try again.");
      setPending(false);
    }
  };

  return (
    <Modal titleId="delete-board-title" onClose={onClose}>
      <h2 id="delete-board-title" className="text-xl font-bold wrap-anywhere">Delete {board.title}?</h2>
      <p className="mt-2 font-medium text-brand-muted">
        All its tasks will be removed for every member. This can't be undone.
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-800">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onClose} className="rounded-xl px-5 py-2.5 font-bold hover:bg-brand-card">
          Keep board
        </button>
        <button type="button" onClick={handleDelete} disabled={pending} className="rounded-xl bg-red-700 px-5 py-2.5 font-bold text-white hover:bg-red-800 disabled:opacity-75">
          {pending ? "Deleting…" : "Delete board"}
        </button>
      </div>
    </Modal>
  );
}
