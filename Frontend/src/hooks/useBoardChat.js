import { useEffect, useState } from "react";
import API from "../api/axios";
import useFeed from "./useFeed";

export default function useBoardChat(boardId, userId, isOpen) {
  const readKey = `chat-read:${userId}:${boardId}`;
  const feed = useFeed(`/messages/board/${boardId}`, "newMessage", "boardId", boardId);
  const [lastRead, setLastRead] = useState(() => localStorage.getItem(readKey) ?? "");
  const newest = feed.items.at(-1)?.createdAt ?? "";

  // While the chat is open, everything in it counts as read
  useEffect(() => {
    if (isOpen && newest) localStorage.setItem(readKey, newest);
  }, [isOpen, newest, readKey]);

  const markRead = () => setLastRead(newest || lastRead);

  const send = async (text) => {
    const { data } = await API.post("/messages", { boardId, text });
    feed.add(data);
  };

  const unread = isOpen
    ? 0
    : feed.items.filter((m) => m.sender?._id !== userId && m.createdAt > lastRead).length;

  return { feed, unread, send, markRead };
}
