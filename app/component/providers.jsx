"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import { api, del, post, put, refresh, setToken } from "@/app/lib/api";
import { cartLink } from "@/app/lib/links";

const Auth = createContext(null);
const Cart = createContext(null);
const Site = createContext(null);
export const useAuth = () => useContext(Auth);
export const useCart = () => useContext(Cart);
export const useSite = () => useContext(Site);

export const STAFF = ["SUPER_ADMIN", "ADMIN", "ADMIN_OPS", "ADMIN_FINANCE", "FINANCE_MANAGER", "SUPPORT_AGENT"];
export const homeFor = (u) => (!u ? "/login" : STAFF.includes(u.role) ? "/admin/dashboard" : ["SELLER", "VENDOR"].includes(u.role) ? "/vendor/dashboard" : u.role === "RESELLER" ? "/reseller/dashboard" : "/account");

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage is off; the page still works */ } },
};

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => { const me = await api("/me"); setUser(me); store.set("bl_signed", 1); return me; }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      // Visitors who never signed in skip the request, except on pages that need an account.
      const priv = /^\/(account|admin|vendor|reseller\/dashboard|checkout)/.test(location.pathname);
      if (store.get("bl_signed", 0) || priv) {
        try { if (await refresh()) await load(); else store.set("bl_signed", 0); } catch { /* shown as signed out; any action will retry */ }
      }
      if (live) setReady(true);
    })();
    return () => { live = false; };
  }, [load]);

  const value = useMemo(() => ({
    user, ready, reload: load,
    async signIn(data) { setToken(data.access_token); return load(); },
    async signOut() { try { await post("/auth/logout"); } finally { setToken(null); setUser(null); store.set("bl_signed", 0); } },
  }), [user, ready, load]);
  return <Auth.Provider value={value}>{children}</Auth.Provider>;
}

const GUEST = "cart:v2";
const EMPTY = { items: [], subtotal: 0 };

function CartProvider({ children }) {
  const { user, ready } = useAuth();
  const [cart, setCart] = useState(null);
  const [open, setOpen] = useState(false);
  const uid = user?.id;
  const latest = useRef(0);

  // Guests keep only ids and quantities; the server always supplies the prices.
  const showGuest = useCallback(async (list) => {
    const n = ++latest.current;
    const items = list.length ? await post("/cart/preview", { items: list }) : [];
    if (n === latest.current) setCart({ items, subtotal: items.reduce((s, i) => s + (i.available && i.stock >= i.quantity ? i.price * i.quantity : 0), 0) });
  }, []);

  const load = useCallback(async () => {
    try {
      if (!uid) return await showGuest(store.get(GUEST, []));
      const n = ++latest.current;
      const guest = store.get(GUEST, []);
      const c = guest.length ? await post("/cart/merge", { items: guest }) : await api("/cart");
      if (guest.length) store.set(GUEST, []);
      if (n === latest.current) setCart(c);
    } catch { setCart((c) => c ?? EMPTY); }
  }, [uid, showGuest]);

  useEffect(() => { if (ready) load(); }, [ready, load]); // eslint-disable-line react-hooks/set-state-in-effect

  const value = useMemo(() => {
    const items = cart?.items ?? [];
    const change = async (sku, quantity, reseller, link) => {
      try {
        if (uid) { const n = ++latest.current; const c = quantity > 0 ? await put("/cart/items", { sku_id: sku, quantity, reseller, ...link }) : await del(`/cart/items/${sku}`); if (n === latest.current) setCart(c); }
        else {
          const list = store.get(GUEST, []);
          const next = list.filter((i) => i.sku_id !== sku);
          const old = list.find((i) => i.sku_id === sku);
          if (quantity > 0) next.push({ ...old, ...(reseller || !old?.reseller ? link : null), sku_id: sku, quantity, reseller: reseller || old?.reseller || "" });
          store.set(GUEST, next);
          await showGuest(next);
        }
        return true;
      } catch (e) { toast.error(e.message); return false; }
    };
    return {
      items, ready: cart !== null, subtotal: cart?.subtotal ?? 0, count: items.reduce((s, i) => s + i.quantity, 0), open, setOpen, reload: load,
      setQty: change,
      remove: (sku) => change(sku, 0),
      async add(sku, qty = 1, reseller = "") {
        const has = items.find((i) => i.sku_id === sku);
        const want = (has?.quantity ?? 0) + qty;
        if (has && want > has.stock) { toast.error(`Only ${has.stock} left in stock`); return false; }
        const ok = await change(sku, Math.min(want, 99), reseller, cartLink());
        if (ok) setOpen(true);
        return ok;
      },
    };
  }, [cart, uid, open, load, showGuest]);
  return <Cart.Provider value={value}>{children}</Cart.Provider>;
}

export default function Providers({ site, children }) {
  return (
    <Site.Provider value={site}>
      <AuthProvider><CartProvider>{children}</CartProvider></AuthProvider>
      <Toaster position="top-center" richColors closeButton />
    </Site.Provider>
  );
}
