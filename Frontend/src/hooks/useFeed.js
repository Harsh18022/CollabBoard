import { useCallback, useEffect, useState } from "react";
import API from "../api/axios";
import socket from "../socket";

const inOrder = (a, b) => a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id);

// Joins two lists without repeating an item (your own arrives twice: as the
// reply to sending it and over the live connection)
const merge = (list, incoming) => {
  const known = new Set(list.map((item) => item._id));
  const added = incoming.filter((item) => !known.has(item._id));
  return added.length ? [...list, ...added].sort(inOrder) : list;
};

// A list that grows live, loaded newest page first: chat, comments or activity.
// `event` adds an item when its `field` equals `id`.
export default function useFeed(path, event, field, id) {
  const [items, setItems] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const loadLatest = useCallback(
    () =>
      API.get(path)
        .then(({ data }) => {
          setItems((list) => {
            const overlaps = data.items.some((item) => list.some((known) => known._id === item._id));
            // After a long time offline the pages may not meet; start from the newest one
            return overlaps ? merge(list, data.items) : data.items;
          });
          setHasMore(data.hasMore);
          setStatus("ready");
        })
        .catch(() => setStatus((s) => (s === "ready" ? s : "error"))),
    [path]
  );

  useEffect(() => {
    const receive = (item) => {
      if (item[field] === id) setItems((list) => merge(list, [item]));
    };
    loadLatest();
    // Catch up on anything sent before the live connection was ready
    socket.on("boardJoined", loadLatest);
    socket.on(event, receive);
    return () => {
      socket.off("boardJoined", loadLatest);
      socket.off(event, receive);
    };
  }, [event, field, id, loadLatest]);

  const loadOlder = async () => {
    const { data } = await API.get(path, { params: { before: items[0]._id } });
    setItems((list) => merge(list, data.items));
    setHasMore(data.hasMore);
  };

  const add = (item) => setItems((list) => merge(list, [item]));

  const retry = () => {
    setStatus("loading");
    loadLatest();
  };

  return { items, hasMore, status, add, loadOlder, retry };
}
