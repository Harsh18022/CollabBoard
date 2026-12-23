import axios from "axios";

// The free host stops the server when nobody uses it and can turn requests away
// while it starts. Instead of failing, wait for it and let the request go again.
const PAUSE_MS = 6000;
const MAX_CHECKS = 12;

let current = null; // the wait in progress, shared by every request that needs it
const listeners = new Set();
const announce = () => listeners.forEach((listener) => listener());

async function checkUntilUp(baseURL) {
  for (let i = 0; i < MAX_CHECKS; i++) {
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
    try {
      await axios.get(`${baseURL}/health`, { timeout: 20000 });
      return true;
    } catch (err) {
      if (err.response) return true; // any answer from the server will do
    }
  }
  return false;
}

// Resolves to true once the server answers, or false when it never did
export function waitForServer(baseURL) {
  if (!current) {
    current = checkUntilUp(baseURL).finally(() => {
      current = null;
      announce();
    });
    announce();
  }
  return current;
}

// For useSyncExternalStore
export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const isWaiting = () => current !== null;
