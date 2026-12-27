"use client";

import { useEffect } from "react";
import { useAuth } from "../providers";
import { post } from "@/app/lib/api";
import { remember } from "@/app/lib/links";

// LinkVisit notes that this page was opened through a shared link. Owners opening their own link don't count.
export default function LinkVisit({ refSlug = "", store = "", via = "", product = "" }) {
  const { user, ready } = useAuth();
  const mine = refSlug ? user?.reseller?.store_slug === refSlug : user?.vendor?.store_slug === store;
  useEffect(() => {
    if (!ready || mine || (!refSlug && !via)) return;
    const visit = remember({ ref: refSlug, store: refSlug ? "" : store, via, product });
    if (visit) post("/links/click", visit).catch(() => { /* counting is not worth interrupting a shopper */ });
  }, [ready, mine, refSlug, store, via, product]);
  return null;
}
