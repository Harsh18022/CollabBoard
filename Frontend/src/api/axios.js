import axios from "axios";
import { waitForServer } from "./serverWait";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// No answer at all: wait for the server, then send the request once more. Only
// for reads, and requests marked `retry` because sending them twice is harmless.
API.interceptors.response.use(undefined, async (err) => {
  const { config } = err;
  const canRepeat = config && !config.repeated && (config.method === "get" || config.retry);
  if (err.response || !canRepeat || !navigator.onLine) throw err;
  if (!(await waitForServer(API.defaults.baseURL))) throw err;
  return API({ ...config, repeated: true });
});

export default API;