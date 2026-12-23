import { Droppable } from "@hello-pangea/dnd";

export default function Column({ column, count, header, children }) {
  return (
    <section
      aria-labelledby={`column-${column.id}`}
      className="flex w-[82vw] max-w-[340px] shrink-0 flex-col rounded-3xl p-3 lg:w-auto lg:max-w-none"
      style={{ background: column.tint }}
    >
      <div className="flex items-center justify-between px-2 pt-1 pb-3">
        <h2 id={`column-${column.id}`} className="text-lg font-bold">{column.title}</h2>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-bold" aria-label={`${count} tasks`}>{count}</span>
      </div>
      {header}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <ul
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-[180px] flex-1 rounded-2xl transition-shadow ${snapshot.isDraggingOver ? "ring-3 ring-brand-blue" : ""}`}
          >
            {children}
            {provided.placeholder}
            {count === 0 && !snapshot.isDraggingOver && (
              <li className="px-2 py-8 text-center text-sm font-semibold text-brand-muted">{column.empty}</li>
            )}
          </ul>
        )}
      </Droppable>
    </section>
  );
}
