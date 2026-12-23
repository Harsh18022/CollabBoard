import API from "../../api/axios";
import Avatar from "../Avatar";
import Composer from "../Composer";
import { FeedState, OlderButton } from "../FeedState";
import useFeed from "../../hooks/useFeed";
import { dayLabel, timeLabel } from "../../utils/dates";

export default function TaskComments({ taskId }) {
  const feed = useFeed(`/comments/task/${taskId}`, "newComment", "taskId", taskId);

  const handleSend = async (text) => {
    const { data } = await API.post("/comments", { taskId, text });
    feed.add(data);
  };

  return (
    <section aria-labelledby="comments-title" className="flex min-h-0 flex-col">
      <h3 id="comments-title" className="font-bold">Comments</h3>
      {/* Reversed column keeps the newest comment in view */}
      <div className="mt-2 mb-3 flex max-h-72 min-h-0 flex-1 flex-col-reverse overflow-y-auto lg:max-h-[440px]">
        <div className="mb-auto">
          <FeedState feed={feed} emptyTitle="No comments yet" emptyText="Ask a question or share an update." />
          <OlderButton feed={feed}>Show older comments</OlderButton>
          <ul>
            {feed.items.map((comment) => {
              const date = new Date(comment.createdAt);
              const name = comment.author?.name ?? "Former member";
              return (
                <li key={comment._id} className="flex gap-2.5 py-2">
                  <Avatar person={{ _id: comment.author?._id ?? "gone", name }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-brand-muted">
                      <span className="font-bold text-brand-ink">{name}</span>{" "}
                      <time dateTime={comment.createdAt}>{dayLabel(date)}, {timeLabel(date)}</time>
                    </p>
                    <p className="font-medium wrap-anywhere whitespace-pre-wrap">{comment.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <Composer label="Comment" placeholder="Write a comment" submitLabel="Post" onSend={handleSend} />
    </section>
  );
}
