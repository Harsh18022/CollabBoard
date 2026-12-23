import { io } from "socket.io-client";

// Connects when a board opens, signed in as whoever is logged in at that moment
const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
  autoConnect: false,
  auth: (send) => send({ token: localStorage.getItem("token") }),
});

export default socket;
