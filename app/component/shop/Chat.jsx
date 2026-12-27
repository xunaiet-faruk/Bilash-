"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Headset, Inbox, Loader2, Mail, Phone, Send, X } from "lucide-react";
import { STAFF, useAuth, useSite } from "../providers";
import { cx, useAction } from "../ui";
import { dateTime, taka } from "@/app/lib/format";
import { api, post } from "@/app/lib/api";

const LIVE = 4; // seconds between checks while the chat is open
const IDLE = 25; // and while it is closed, for the unread dot

const read = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage is off */ } };

// askSupport opens the chat from anywhere and sends a first message for the shopper.
export const askSupport = (message) => window.dispatchEvent(new CustomEvent("ask-support", { detail: message }));

function answers(site) {
  return [
    ["How much is delivery?", `${taka(site.shipping_inside_dhaka)} inside Dhaka and ${taka(site.shipping_outside_dhaka)} everywhere else, for each store in your order.`, "/delivery", "Delivery details"],
    ["Where is my order?", "Enter your order number and phone number to see where it is.", "/track", "Track an order"],
    ["Can I return something?", `Yes, within ${site.return_window_days} days if it arrives damaged, wrong or not as described.`, "/returns", "Return policy"],
    ["How can I pay?", site.pay?.length ? `You can choose from: ${site.pay.join(", ")}.` : "You can see every way to pay at checkout.", "/delivery", "Payment details"],
  ];
}

// useChat keeps one running conversation, stored as a support request so staff can answer it.
function useChat(user, open) {
  const [chat, setChat] = useState(null); // null: loading, false: none yet
  const [seen, setSeen] = useState(0);
  const turn = useRef(0);
  const id = useRef(null);
  const uid = user?.id;

  const load = useCallback(async () => {
    const n = ++turn.current;
    try {
      if (!id.current) id.current = (await api("/tickets")).items.find((t) => t.category === "CHAT" && t.status !== "CLOSED")?.id ?? null;
      const c = id.current ? await api(`/tickets/${id.current}`) : false;
      if (n !== turn.current) return;
      setChat(c);
      setSeen(read(`chat:${id.current}`));
    } catch { /* keep what is on screen and try again */ }
  }, []);

  useEffect(() => {
    id.current = null;
    if (!uid) return;
    const first = setTimeout(load, 0);
    const runs = turn;
    return () => { clearTimeout(first); runs.current++; };
  }, [uid, load]);

  const running = !!chat;
  useEffect(() => {
    if (!uid || (!open && !running)) return;
    const t = setInterval(() => { if (!document.hidden) load(); }, (open ? LIVE : IDLE) * 1000);
    return () => clearInterval(t);
  }, [uid, open, running, load]);

  const messages = (uid && chat && chat.messages) || [];
  const replies = messages.filter((m) => m.staff).length;
  useEffect(() => {
    if (open && id.current && replies > read(`chat:${id.current}`)) { write(`chat:${id.current}`, replies); setSeen(replies); }
  }, [open, replies]);

  const send = async (message) => {
    if (chat === null) await load(); // find a running conversation before starting one
    // A closed conversation stays in the archive; the next message starts a new one.
    if (id.current && chat?.status !== "CLOSED") {
      const n = ++turn.current;
      const c = await post(`/tickets/${id.current}/messages`, { message });
      if (n === turn.current) setChat(c);
    } else {
      id.current = (await post("/tickets", { subject: `Live chat: ${message.slice(0, 80)}`, category: "CHAT", message })).id;
      await load();
    }
  };
  return { messages, loading: !!uid && chat === null, closed: !!chat && chat.status === "CLOSED", unread: Math.max(0, replies - seen), send };
}

const Bubble = ({ mine, children, at }) => (
  <div className={cx("flex animate-rise", mine && "justify-end")}>
    <div className={cx("max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed", mine ? "rounded-br-md bg-brand-navy text-white" : "rounded-bl-md bg-white text-ink shadow-sm")}>
      <div className="whitespace-pre-wrap break-words">{children}</div>
      {at && <p className={cx("mt-0.5 text-[0.6875rem]", mine ? "text-slate-300" : "text-slate-500")}>{dateTime(at)}</p>}
    </div>
  </div>
);

function Panel({ chat, close }) {
  const { user } = useAuth();
  const site = useSite();
  const path = usePathname();
  const staff = STAFF.includes(user?.role);
  const [asked, setAsked] = useState([]);
  const [text, setText] = useState("");
  const [busy, run] = useAction();
  const box = useRef(null);
  const faq = answers(site);
  const n = chat.messages.length + asked.length;
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" }); }, [n]);
  const submit = async (e) => {
    e.preventDefault();
    const message = text.trim();
    if (message && (await run(() => chat.send(message)))) setText("");
  };
  const phone = site.support_phone?.trim();
  const intl = phone?.replace(/\D/g, "").replace(/^0/, "880");
  const ways = [phone && ["Call", `tel:${phone}`, Phone], phone && ["WhatsApp", `https://wa.me/${intl}`, Headset], site.support_email && ["Email", `mailto:${site.support_email}`, Mail]].filter(Boolean);
  return (
    <section role="dialog" aria-label="Chat with support" onKeyDown={(e) => e.key === "Escape" && close()}
      className="fixed inset-x-3 bottom-3 z-50 flex h-[min(35rem,calc(100dvh-1.5rem))] animate-rise flex-col overflow-hidden rounded-3xl border border-line bg-[#f4f6f9] shadow-2xl shadow-brand-navy/25 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[23.25rem]">
      <header className="flex items-center gap-3 bg-brand-navy px-4 py-3.5 text-white">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><Headset className="h-5 w-5" aria-hidden /></span>
        <div className="min-w-0 flex-1"><h2 className="title text-lg leading-6">{site.site_name} support</h2><p className="text-xs text-slate-300">{chat.messages.length ? "New replies show up here on their own" : "Ask us anything about your order"}</p></div>
        <button type="button" onClick={close} aria-label="Close chat" className="press grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"><X className="h-5 w-5" /></button>
      </header>
      <div ref={box} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        <Bubble>{`Hello${user ? ` ${user.full_name?.split(" ")[0] || ""}` : ""}! How can we help?`}</Bubble>
        {chat.loading && <p className="flex justify-center py-2 text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-label="Loading messages" /></p>}
        {chat.messages.map((m, i) => <Bubble key={i} mine={m.mine} at={m.at}>{m.body}</Bubble>)}
        {chat.closed && <p className="text-center text-xs text-slate-500">This conversation was closed. A new message starts another one.</p>}
        {asked.map((i, k) => <div key={k} className="space-y-3"><Bubble mine>{faq[i][0]}</Bubble><Bubble>{faq[i][1]} <Link href={faq[i][2]} className="font-semibold text-brand-orange-dark underline-offset-2 hover:underline">{faq[i][3]}</Link></Bubble></div>)}
        <ul className="flex flex-wrap gap-2" aria-label="Common questions">{faq.map(([q], i) => !asked.includes(i) && <li key={q}><button type="button" onClick={() => setAsked((a) => [...a, i])} className="press rounded-full border border-brand-navy/20 bg-white px-3 py-1.5 text-[0.8125rem] font-medium text-brand-navy hover:border-brand-orange hover:text-brand-orange-dark">{q}</button></li>)}</ul>
      </div>
      {ways.length > 0 && <div className="flex gap-2 border-t border-line bg-white px-4 pt-3">{ways.map(([l, h, I]) => <a key={l} href={h} target={h.startsWith("https") ? "_blank" : undefined} rel="noreferrer" className="press flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-slate-100 text-[0.8125rem] font-semibold text-brand-navy hover:bg-slate-200"><I className="h-4 w-4" aria-hidden />{l}</a>)}</div>}
      {staff ? <div className={FOOT}><Link href="/admin/dashboard/support" className={CTA}><Inbox className="h-4 w-4" />Open the support inbox</Link></div>
        : !user ? <div className={FOOT}><Link href={`/login?next=${encodeURIComponent(path)}`} className={CTA}>Sign in to message us<ArrowRight className="h-4 w-4" /></Link></div>
          : <form onSubmit={submit} className={cx(FOOT, "flex items-end gap-2")}><textarea aria-label="Your message" rows={1} maxLength={5000} placeholder="Write a message" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e); }} className="field-sizing-content max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-slate-300 px-3.5 py-2.5 leading-5 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20" /><button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-orange-dark text-white hover:bg-[#b9380b] disabled:opacity-40">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</button></form>}
    </section>
  );
}
const FOOT = "bg-white p-4 pt-3";
const CTA = "press flex h-11 items-center justify-center gap-2 rounded-full bg-brand-orange-dark text-sm font-semibold text-white hover:bg-[#b9380b]";

export default function Chat() {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [hello, setHello] = useState(false);
  const chat = useChat(STAFF.includes(user?.role) ? null : user, open);
  const fab = useRef(null);
  const [, run] = useAction();
  const latest = useRef(null);
  useEffect(() => {
    latest.current = (message) => {
      setOpen(true);
      setHello(false);
      // Pressing the button twice must not send the same message twice.
      if (user && !STAFF.includes(user.role) && !chat.messages.some((m) => m.mine && m.body === message)) run(() => chat.send(message));
    };
  });
  useEffect(() => { const f = (e) => latest.current(e.detail); window.addEventListener("ask-support", f); return () => window.removeEventListener("ask-support", f); }, []);
  // One greeting per visit.
  useEffect(() => {
    try { if (sessionStorage.getItem("chat-hello")) return; } catch { return; }
    const a = setTimeout(() => setHello(true), 2500);
    const b = setTimeout(() => { setHello(false); try { sessionStorage.setItem("chat-hello", "1"); } catch { /* storage is off */ } }, 12000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  if (!ready) return null;
  if (open) return <Panel chat={chat} close={() => { setOpen(false); setTimeout(() => fab.current?.focus({ preventScroll: true }), 0); }} />;
  const show = () => { setOpen(true); setHello(false); };
  return (
    <div className="no-print pointer-events-none fixed bottom-4 right-4 z-30 flex items-center gap-2.5 sm:bottom-6 sm:right-6">
      {(hello || chat.unread > 0) && <button type="button" onClick={show} className="pointer-events-auto animate-up rounded-2xl rounded-br-md bg-brand-navy px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-brand-navy/20">{chat.unread > 0 ? "Support replied to you" : "Hello! Need a hand?"}</button>}
      <button ref={fab} type="button" onClick={show} aria-label={chat.unread ? `Open chat, ${chat.unread} new replies` : "Open chat"} className="press pointer-events-auto relative grid h-14 w-14 place-items-center rounded-full bg-brand-navy shadow-xl shadow-brand-navy/30 hover:bg-brand-navy-light">
        <span className="absolute inset-0 -z-10 animate-breathe rounded-full bg-brand-navy" aria-hidden />
        <span className="flex h-6 w-8 items-center justify-center gap-[3px] rounded-[0.6875rem] rounded-bl-[3px] bg-white" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="h-1 w-1 animate-typing rounded-full bg-brand-navy" style={{ animationDelay: `${i * 0.18}s` }} />)}</span>
        {chat.unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-orange-dark px-1 text-[0.6875rem] font-bold text-white ring-2 ring-white">{chat.unread}</span>}
      </button>
    </div>
  );
}
