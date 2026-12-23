import Avatar from "../Avatar";
import { dayLabel, timeLabel } from "../../utils/dates";

const GROUP_GAP = 5 * 60 * 1000;

export default function MessageList({ messages, userId }) {
  return messages.map((message, i) => {
    const previous = messages[i - 1];
    const date = new Date(message.createdAt);
    const day = dayLabel(date);
    const newDay = !previous || dayLabel(new Date(previous.createdAt)) !== day;
    const newGroup =
      newDay ||
      previous.sender?._id !== message.sender?._id ||
      date - new Date(previous.createdAt) > GROUP_GAP;
    const mine = message.sender?._id === userId;
    const name = message.sender?.name ?? "Former member";

    return (
      <div key={message._id}>
        {newDay && <p className="pt-4 pb-1 text-center text-sm font-bold text-brand-muted">{day}</p>}
        <div className={`flex gap-2 ${newGroup ? "mt-3" : "mt-1"} ${mine ? "justify-end" : ""}`}>
          {!mine && (newGroup ? <Avatar person={{ _id: message.sender?._id ?? "gone", name }} /> : <span className="w-7 shrink-0" />)}
          <div className={`flex max-w-[80%] min-w-0 flex-col ${mine ? "items-end" : "items-start"}`}>
            {newGroup && (
              <p className="mb-1 text-sm font-medium text-brand-muted">
                <span className={mine ? "sr-only" : "font-bold text-brand-ink"}>{mine ? "You" : name}</span>{" "}
                <time dateTime={message.createdAt}>{timeLabel(date)}</time>
              </p>
            )}
            <p
              className={`rounded-2xl px-3.5 py-2 font-medium wrap-anywhere whitespace-pre-wrap ${
                mine ? "bg-brand-blue text-white" : "bg-brand-card text-brand-ink"
              }`}
            >
              {message.text}
            </p>
          </div>
        </div>
      </div>
    );
  });
}
