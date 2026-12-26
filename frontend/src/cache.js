// Last API response, shown instantly while fresh data loads
export function readCache(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}
export function writeCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch { /* storage full or blocked */ }
}
