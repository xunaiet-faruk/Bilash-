"use client";

import { useState } from "react";
import { Copy, ImageDown, Share2 } from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp, FaYoutube } from "react-icons/fa6";
import { toast } from "sonner";
import { Button, Modal, Tabs, Textarea, Thumb, isKnownImage, useAction } from "../ui";
import { SOURCES, shareUrl } from "@/app/lib/links";
import { taka } from "@/app/lib/format";

const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); toast.success(done); return true; } catch { toast.error("Your browser blocked copying. Select the text and copy it."); return false; } };

// Facebook and WhatsApp open with the link filled in. The others have no such page, so the post is copied instead.
const PLACES = [
  ["facebook", FaFacebookF, "bg-[#1877F2]"], ["whatsapp", FaWhatsapp, "bg-[#128C4B]"],
  ["instagram", FaInstagram, "bg-[#C13584]"], ["tiktok", FaTiktok, "bg-black"], ["youtube", FaYoutube, "bg-[#D90000]"],
];

const CAPTION = {
  bn: ({ title, price, store }) => (store ? `${title}\n\nআমাদের দোকানের সব পণ্য দেখুন ও অর্ডার করুন 👇` : `${title}\n\nদাম: ${taka(price)}\n\nঅর্ডার করতে লিংকে ক্লিক করুন 👇`),
  en: ({ title, price, store }) => (store ? `${title}\n\nSee everything in our store and order here 👇` : `${title}\n\nPrice: ${taka(price)}\n\nTap the link to order 👇`),
};

// Photos go through the site's own image address, so saving works for pictures kept elsewhere too.
async function photo(src) {
  const res = await fetch(isKnownImage(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75` : src, { headers: { Accept: "image/jpeg,image/png" } });
  if (!res.ok) throw new Error("The photo couldn't be loaded");
  const blob = await res.blob();
  return new File([blob], `photo.${(blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg")}`, { type: blob.type });
}

// ShareModal gets a product or a whole store ready to post. item: { title, path, image, price, store, ref, note }
export default function ShareModal({ item, onClose }) {
  return <Modal open={!!item} onClose={onClose} title={item?.store ? "Share your store" : "Share this product"}>{item && <Body key={item.path} item={item} />}</Modal>;
}

function Body({ item }) {
  const [lang, setLang] = useState("bn");
  const [text, setText] = useState(() => CAPTION.bn(item));
  const [busy, run] = useAction();
  const url = (via) => location.origin + shareUrl(item.path, { ref: item.ref, via });
  const full = (via) => `${text.trim()}\n${url(via)}`;
  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);

  const go = async (via) => {
    if (via === "whatsapp") return window.open(`https://wa.me/?text=${encodeURIComponent(full(via))}`, "_blank", "noopener");
    if (via === "facebook") {
      // Facebook doesn't accept a ready caption, so it is put on the clipboard. The window opens first or browsers block it.
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url(via))}`, "_blank", "noopener");
      return copy(text.trim(), "Caption copied. Paste it into your Facebook post.");
    }
    return copy(full(via), `Post copied. Paste it in ${SOURCES[via]}.`);
  };
  const save = () => run(async () => {
    const f = await photo(item.image);
    const href = URL.createObjectURL(f);
    Object.assign(document.createElement("a"), { href, download: f.name }).click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });
  const more = () => run(async () => {
    const data = { title: item.title, text: full("link") };
    try {
      const files = item.image ? [await photo(item.image)] : [];
      await navigator.share(files.length && navigator.canShare?.({ files }) ? { ...data, files } : data);
    } catch (e) { if (e.name !== "AbortError") throw new Error("This device couldn't open its share menu"); }
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3"><Thumb src={item.image} name={item.title} className="h-14 w-14" /><div className="min-w-0"><p className="line-clamp-2 font-semibold leading-snug">{item.title}</p>{item.note && <p className="text-sm font-medium text-emerald-700">{item.note}</p>}</div></div>
      {local && <p className="rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900">The site is running on this computer, so other people can&apos;t open this link yet. It will work once the site is online.</p>}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3"><label htmlFor="share-text" className="text-[0.8125rem] font-medium text-slate-700">Caption</label><Tabs value={lang} onChange={(l) => { setLang(l); setText(CAPTION[l](item)); }} items={[["bn", "বাংলা"], ["en", "English"]]} /></div>
        <Textarea id="share-text" rows={5} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <ul className="grid grid-cols-5 gap-2">{PLACES.map(([k, I, c]) => <li key={k}><button type="button" onClick={() => go(k)} className="flex w-full flex-col items-center gap-1.5 rounded-xl py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"><span className={`grid h-11 w-11 place-items-center rounded-full text-white ${c}`}><I className="h-5 w-5" aria-hidden /></span>{SOURCES[k]}</button></li>)}</ul>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 pl-3.5"><p className="min-w-0 flex-1 truncate text-sm text-slate-700">{url("link")}</p><Button size="sm" variant="navy" onClick={() => copy(url("link"), "Link copied")}><Copy className="h-3.5 w-3.5" />Copy link</Button></div>
      <div className="flex flex-wrap gap-2">
        {item.image && <Button size="sm" variant="outline" busy={busy} onClick={save}><ImageDown className="h-4 w-4" />Save photo</Button>}
        {typeof navigator !== "undefined" && navigator.share && <Button size="sm" variant="outline" busy={busy} onClick={more}><Share2 className="h-4 w-4" />More apps</Button>}
      </div>
      <p className="text-xs leading-relaxed text-slate-500">{item.ref ? "You earn when someone buys through your link. If they come back within 30 days and buy something from your store's list, it still counts, unless they open another shared link first." : "Reports shows how many people opened your links and what they ordered."}</p>
    </div>
  );
}
