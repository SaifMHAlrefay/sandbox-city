import { DISTRICTS, PLACES, RANKS } from "./data.js";

const KEY = "sandboxcity3d.v1";
export let S = { cleared: {}, hints: {}, drafts: {}, seen: {}, fixShown: {}, pos: null };
try { const j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j && typeof j === "object") S = Object.assign(S, j); } catch (e) {}
// Saved data is only trusted as plain numbers and strings for places that exist.
{
  const ids = new Set(PLACES.map(p => p.id)), num = (v, max) => Math.max(0, Math.min(max, Number(v) || 0));
  const clean = (o, f) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k]) => ids.has(k)).map(([k, v]) => [k, f(v)]));
  S.cleared = clean(S.cleared, v => Math.round(num(v, 500)));
  S.hints = clean(S.hints, v => Math.round(num(v, 3)));
  S.fixShown = clean(S.fixShown, v => !!v);
  S.drafts = clean(S.drafts, v => String(v).slice(0, 20000));
  S.seen = S.seen && typeof S.seen === "object" ? S.seen : {};
  S.pos = S.pos && Number.isFinite(+S.pos.x) && Number.isFinite(+S.pos.z) ? { x: +S.pos.x, z: +S.pos.z, yaw: +S.pos.yaw || 0 } : null;
}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
export const resetAll = () => { S = { cleared: {}, hints: {}, drafts: {}, seen: {}, fixShown: {}, pos: null }; save(); };

export const D = Object.fromEntries(DISTRICTS.map(d => [d.id, d]));
export const P = Object.fromEntries(PLACES.map(p => [p.id, p]));
export const rep = () => Object.values(S.cleared).reduce((a, b) => a + b, 0);
export const rankOf = r => { let i = 0; RANKS.forEach((x, j) => { if (r >= x[0]) i = j; }); return i; };
export const clearedIn = d => PLACES.filter(p => p.d === d && p.id in S.cleared).length;
export const prevOf = d => DISTRICTS.find(x => x.tier === D[d].tier - 1);
export const unlocked = d => D[d].tier === 1 || clearedIn(prevOf(d).id) >= 3;
export const langName = l => l === "py" ? "Python" : "JavaScript";
