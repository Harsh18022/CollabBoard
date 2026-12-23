import { useEffect, useRef } from "react";

export default function Modal({ titleId, wide = false, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // Closing before removal returns focus to whatever opened the dialog
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby={titleId}
      className={`m-auto w-[calc(100%-2.5rem)] rounded-3xl bg-white p-5 text-brand-ink backdrop:bg-brand-ink/50 sm:p-7 ${wide ? "max-w-lg lg:max-w-4xl" : "max-w-md"}`}
    >
      {children}
    </dialog>
  );
}
