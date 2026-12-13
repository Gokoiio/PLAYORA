const KEY = "playora.v1";
const fresh = () => ({ scores: {}, favorites: [], recent: [], gamesPlayed: 0, playSeconds: 0, wins: 0, achievements: [] });

export function readStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    return { ...fresh(), ...(saved && typeof saved === "object" ? saved : {}) };
  } catch {
    return fresh();
  }
}

export function writeStore(store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch (error) {
    console.warn("Playora could not save progress.", error);
  }
}

export function addAchievement(store, id) {
  if (!store.achievements.includes(id)) store.achievements.push(id);
}
