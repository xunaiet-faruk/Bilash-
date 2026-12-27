// Shared links. The last one a shopper follows is remembered for 30 days and sent along when
// they add something to the cart, so whoever shared it still earns from a later purchase.
const KEY = "bl_link", SEEN = "bl_link_seen", DAYS = 30;

// The places a link can be posted. The API keeps the same list.
export const SOURCES = { facebook: "Facebook", whatsapp: "WhatsApp", messenger: "Messenger", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", link: "Other links" };

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage is off; the page still works */ } };

// shareUrl adds who is sharing (a reseller's slug) and where to a page address.
export function shareUrl(path, { ref, via } = {}) {
  const q = new URLSearchParams();
  if (ref) q.set("ref", ref);
  if (via) q.set("via", via);
  return path + (q.size ? `?${q}` : "");
}

export function recall() {
  const l = read(KEY);
  return l && Date.now() - l.at < DAYS * 864e5 ? l : null;
}

// remember stores a visit through a shared link. It returns the visit when it should be counted.
// Moving around a reseller's own pages carries the same ref without a place, which isn't a new visit.
export function remember({ ref = "", store = "", via = "", product = "" }) {
  const old = recall();
  if (!via && ref && old?.ref === ref) return null;
  const source = SOURCES[via] ? via : "link";
  write(KEY, { ref, store, via: source, at: Date.now() });
  // Opening the same link again on the same day counts once.
  const day = new Date().toISOString().slice(0, 10), id = [ref, store, source, product].join("|");
  const seen = read(SEEN);
  const ids = seen?.day === day ? seen.ids : [];
  if (ids.includes(id)) return null;
  write(SEEN, { day, ids: [...ids, id].slice(-200) });
  return { ref, store, via: source, product };
}

// cartLink is what the cart needs to know about the remembered link.
export function cartLink() {
  const l = recall();
  return l ? { link_ref: l.ref, link_store: l.store, via: l.via } : {};
}
