/** Pure helpers shared by the simulation. Amounts are millions of USD. */
export const round = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export function hash(value) {
  let h = 2166136261;
  for (const char of String(value))
    h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const pick = (items, seed) =>
  items[Math.floor(hash(seed) * items.length)];
export const fail = (message) => {
  throw new Error(message);
};
export const text = (value, max = 80) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
export function amount(value, min, max) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  )
    fail("Valor inválido. Confira o intervalo permitido.");
  return round(value);
}
export function allocation(value) {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    value.some((n) => !Number.isInteger(n) || n < 0 || n > 100) ||
    value.reduce((a, n) => a + n, 0) !== 100
  )
    fail("Distribua exatamente 100 pontos entre as três prioridades.");
  return [...value];
}
export const activeStages = ["Desenvolvimento", "Filmagem", "Pós-produção"];
export const unfinished = (film) => activeStages.includes(film.stage);
export const total = (items, key) =>
  round(items.reduce((sum, item) => sum + (Number(item[key]) || 0), 0));
export function addNews(state, title, details = {}) {
  state.news.unshift({ week: state.week, text: title, ...details });
  state.news = state.news.slice(0, 120);
}
