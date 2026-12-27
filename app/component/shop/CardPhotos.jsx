"use client";

import { useRef, useState } from "react";
import { Img, cx } from "../ui";

const MAX = 5;

// useCardPhotos drives a card's photos: move the mouse across the photo, or swipe on a phone.
// The handlers go on the whole card, because the product link lies over the photo.
export function useCardPhotos(p) {
  const photos = [...new Set([p.image, ...(p.images || [])].filter(Boolean))].slice(0, MAX);
  const n = photos.length;
  const box = useRef(null);
  const touch = useRef(null);
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(false); // the other photos load on first contact
  if (n < 2) return { photos, at: 0, ready: false, box, on: {} };
  const on = {
    onPointerMove: (e) => {
      if (e.pointerType !== "mouse") return;
      const r = box.current.getBoundingClientRect();
      const inside = e.clientY >= r.top && e.clientY <= r.bottom;
      setReady(true);
      setAt(inside ? Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n))) : 0);
    },
    onPointerLeave: (e) => { if (e.pointerType === "mouse") setAt(0); },
    onTouchStart: (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, moved: false }; setReady(true); },
    onTouchMove: (e) => {
      const t = touch.current;
      if (!t || t.moved) return;
      const dx = e.touches[0].clientX - t.x;
      if (Math.abs(dx) < 24 || Math.abs(dx) < Math.abs(e.touches[0].clientY - t.y)) return;
      t.moved = true;
      setAt((i) => (i + (dx < 0 ? 1 : n - 1)) % n);
    },
    // A swipe must not also open the product.
    onClickCapture: (e) => { if (touch.current?.moved) { e.preventDefault(); e.stopPropagation(); } touch.current = null; },
  };
  return { photos, at, ready, box, on };
}

// The first photo stays put and the others slide in over it, so a slow photo never leaves a blank card.
export default function CardPhotos({ photos, at, ready, priority, sizes, raised }) {
  return (
    <>
      <Img src={photos[0]} alt="" priority={priority} sizes={sizes} className="transition-transform duration-800 group-hover:scale-105" />
      {ready && photos.slice(1).map((src, i) => <span key={src} className={cx("absolute inset-0 transition-transform duration-450 ease-glide", i + 1 > at && "translate-x-full")}><Img src={src} alt="" sizes={sizes} /></span>)}
      {photos.length > 1 && <span aria-hidden className={cx("absolute left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-slate-900/35 px-1.5 py-1", raised ? "bottom-9" : "bottom-2")}>{photos.map((src, i) => <span key={src} className={cx("h-1.5 rounded-full transition-all", i === at ? "w-3.5 bg-white" : "w-1.5 bg-white/60")} />)}</span>}
    </>
  );
}
