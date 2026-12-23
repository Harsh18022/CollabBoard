// Slows down password guessing: a limited number of tries per account, then a
// wait. Kept in memory, so a server restart clears it.
const MAX_TRIES = 8;
const WAIT_MS = 15 * 60 * 1000;
const MAX_KEYS = 10000;

const tries = new Map(); // key -> { count, until }

function makeRoom() {
  const now = Date.now();
  for (const [key, entry] of tries) {
    if (entry.until <= now) tries.delete(key);
  }
  // Still full: drop the oldest
  if (tries.size >= MAX_KEYS) tries.delete(tries.keys().next().value);
}

// Counts a try before the password is checked, so many requests sent at once
// can't slip through. Returns the minutes to wait, or 0 when it may go ahead.
function startAttempt(key) {
  const now = Date.now();
  let entry = tries.get(key);
  if (!entry || entry.until <= now) {
    tries.delete(key);
    if (tries.size >= MAX_KEYS) makeRoom();
    entry = { count: 0, until: now + WAIT_MS };
    tries.set(key, entry);
  }
  if (entry.count >= MAX_TRIES) return Math.ceil((entry.until - now) / 60000);
  entry.count += 1;
  return 0;
}

// Call when the password was right
const clearAttempts = (key) => tries.delete(key);

function sendTooMany(res, minutes) {
  res
    .status(429)
    .set("Retry-After", String(minutes * 60))
    .json({ message: `Too many wrong passwords. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.` });
}

module.exports = { startAttempt, clearAttempts, sendTooMany };
