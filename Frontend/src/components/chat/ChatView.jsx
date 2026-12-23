import { useRef } from "react";
import Composer from "../Composer";
import { FeedState, OlderButton } from "../FeedState";
import MessageList from "./MessageList";

export default function ChatView({ chat, userId }) {
  const scrollRef = useRef(null);
  const { feed } = chat;

  const handleSend = async (text) => {
    await chat.send(text);
    scrollRef.current?.scrollTo({ top: 0 }); // the list is reversed, so 0 is the newest message
  };

  return (
    <>
      {/* Reversed column keeps the newest message in view */}
      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain px-4 pb-4">
        <div role="log" aria-label="Messages" className={feed.items.length === 0 ? "my-auto" : "mb-auto"}>
          <FeedState feed={feed} emptyTitle="No messages yet" emptyText="Everyone on this board can read and reply here." />
          <OlderButton feed={feed}>Show older messages</OlderButton>
          <MessageList messages={feed.items} userId={userId} />
        </div>
      </div>
      <div className="border-t-2 border-brand-card p-3">
        <Composer label="Message" placeholder="Write a message" submitLabel="Send" autoFocus onSend={handleSend} />
      </div>
    </>
  );
}
