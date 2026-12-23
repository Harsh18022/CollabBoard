// Picks the same list entry for the same id every time
export const pickFor = (id, list) => {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return list[hash % list.length];
};
