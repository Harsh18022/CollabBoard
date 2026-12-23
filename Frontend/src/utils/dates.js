const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const pad = (n) => String(n).padStart(2, "0");

// Due dates are plain "YYYY-MM-DD" days, so everyone sees the same day in any time zone
export const toDayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromDayKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Whole days from today: -1 is yesterday, 0 today, 1 tomorrow
export const daysFromToday = (date) => Math.round((startOfDay(date) - startOfDay(new Date())) / 86400000);

export const shortDate = (date) =>
  date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  });

export const dayLabel = (date) => {
  const days = daysFromToday(date);
  if (days === 0) return "Today";
  if (days === -1) return "Yesterday";
  return shortDate(date);
};

export const timeLabel = (date) => date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
