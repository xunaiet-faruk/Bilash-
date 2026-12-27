"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, ImagePlus, Inbox, Loader2, Star, X } from "lucide-react";
import { toast } from "sonner";
import { STATUS, human } from "@/app/lib/format";
import { api, uploadImage } from "@/app/lib/api";

export const cx = (...a) => a.filter(Boolean).join(" ");

/* ── Data ─────────────────────────────────────────────────────────────── */

// useApi loads data for a page. path = null waits.
export function useApi(path) {
  const [state, set] = useState({ data: null, error: null, path: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    const c = new AbortController();
    api(path, { signal: c.signal }).then(
      (data) => set({ data, error: null, path }),
      (e) => { if (e.name !== "AbortError") set({ data: null, error: e, path }); },
    );
    return () => c.abort();
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((data) => set((s) => ({ ...s, data })), []);
  return { data: state.data, error: state.error, loading: state.path !== path, reload, setData };
}

// useAction runs a save, shows the result and blocks double clicks.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const run = useCallback(async (fn, done) => {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    try {
      const r = await fn();
      if (done) toast.success(done);
      return r ?? true;
    } catch (e) {
      toast.error(e.message);
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);
  return [busy, run];
}

/* ── Buttons and labels ───────────────────────────────────────────────── */

const BTN = {
  primary: "bg-brand-orange-dark text-white hover:bg-[#b9380b]",
  navy: "bg-brand-navy text-white hover:bg-brand-navy-light",
  outline: "border border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  danger: "bg-red-600 text-white hover:bg-red-700",
};
const SIZE = { sm: "h-9 px-3.5 text-[0.8125rem]", md: "h-11 px-5 text-sm", lg: "h-12 px-7 text-[0.9375rem]", icon: "h-10 w-10" };

export function Button({ variant = "primary", size = "md", busy, className, children, href, type = "button", disabled, ...rest }) {
  const c = cx("inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold press disabled:cursor-not-allowed disabled:opacity-50", BTN[variant], SIZE[size], className);
  if (href) return <Link href={href} className={c} {...rest}>{children}</Link>;
  return (
    <button type={type} className={c} disabled={disabled || busy} aria-busy={busy || undefined} {...rest}>
      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

const TONE = {
  green: "bg-emerald-50 text-emerald-800 ring-emerald-600/20", amber: "bg-amber-50 text-amber-800 ring-amber-600/25", red: "bg-red-50 text-red-700 ring-red-600/20", blue: "bg-blue-50 text-blue-700 ring-blue-600/20",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/20", cyan: "bg-cyan-50 text-cyan-800 ring-cyan-600/20", slate: "bg-slate-100 text-slate-700 ring-slate-500/20",
};
export const Badge = ({ tone = "slate", children }) => <span className={cx("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", TONE[tone])}>{children}</span>;
export const Status = ({ value }) => { const [label, tone] = STATUS[value] || [human(value), "slate"]; return <Badge tone={tone}>{label}</Badge>; };

export function Stars({ value = 0, size = 14 }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${Number(value).toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }} className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"} aria-hidden />)}
    </span>
  );
}

/* ── Images ───────────────────────────────────────────────────────────── */

const HOSTS = (process.env.NEXT_PUBLIC_IMAGE_HOSTS || "images.unsplash.com").split(",").map((h) => h.trim());
export const isKnownImage = (src) => { if (src.startsWith("/")) return true; try { return HOSTS.includes(new URL(src).hostname); } catch { return false; } };

// Img fills its (relative, sized) parent and falls back to a placeholder.
export function Img({ src, alt = "", sizes = "200px", className, priority }) {
  const [bad, setBad] = useState(null);
  if (!src || bad === src) return <span className="absolute inset-0 grid place-items-center bg-slate-100 text-slate-300"><ImagePlus className="h-1/4 max-h-10 w-1/4 max-w-10" aria-hidden /></span>;
  return <Image src={src} alt={alt} fill sizes={sizes} preload={priority} unoptimized={!isKnownImage(src)} onError={() => setBad(src)} className={cx("object-cover", className)} />;
}

// With a name and no photo it shows the initials, for stores and people.
export const Thumb = ({ src, alt, name, className = "h-12 w-12" }) => !src && name
  ? <span aria-hidden className={cx("grid shrink-0 place-items-center overflow-hidden rounded-xl bg-orange-50 font-bold text-brand-orange-dark", className)}>{name.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase()}</span>
  : <span className={cx("relative block shrink-0 overflow-hidden rounded-xl bg-slate-100", className)}><Img src={src} alt={alt} sizes="96px" /></span>;

/* ── Layout pieces ────────────────────────────────────────────────────── */

export const Card = ({ title, action, children, className, pad = true }) => (
  <section className={cx("min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03]", className)}>
    {title && <header className="flex min-h-14 items-center justify-between gap-3 border-b border-slate-100 px-5 py-3"><h2 className="text-[0.9375rem] font-semibold text-slate-900">{title}</h2>{action}</header>}
    <div className={pad ? "p-5" : ""}>{children}</div>
  </section>
);

export const PageHead = ({ title, text, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0"><h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>{text && <p className="mt-1 max-w-2xl text-sm text-slate-600">{text}</p>}</div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

export const Skeleton = ({ className }) => <div className={cx("animate-pulse rounded-xl bg-slate-200/70", className)} />;
export const Loading = ({ rows = 5 }) => <div className="space-y-3 p-5" role="status" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>;

export const Empty = ({ title = "Nothing here yet", text, icon: Icon = Inbox, children }) => (
  <div className="flex flex-col items-center px-6 py-14 text-center">
    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-500"><Icon className="h-6 w-6" aria-hidden /></span>
    <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
    {text && <p className="mt-1 max-w-sm text-sm text-slate-600">{text}</p>}
    {children && <div className="mt-5">{children}</div>}
  </div>
);

export const Failed = ({ error, retry }) => <Empty icon={AlertTriangle} title={error?.status === 404 ? "We couldn't find that" : "This didn't load"} text={error?.message}>{retry && error?.status !== 404 && <Button variant="outline" size="sm" onClick={retry}>Try again</Button>}</Empty>;

// Load shows the right state for a useApi result.
export function Load({ of, children, rows }) {
  if (of.error) return <Failed error={of.error} retry={of.reload} />;
  if (!of.data) return <Loading rows={rows} />;
  return children(of.data);
}

/* ── Forms ────────────────────────────────────────────────────────────── */

export const field = "block w-full rounded-xl border border-slate-300 bg-white px-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 disabled:bg-slate-50 disabled:text-slate-500";

export function Field({ label, hint, children, className }) {
  return <label className={cx("block min-w-0", className)}><span className="mb-1.5 block text-[0.8125rem] font-medium text-slate-700">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}</label>;
}
export const Input = ({ label, hint, wrap, className, ...p }) => { const el = <input className={cx(field, "h-11", className)} {...p} />; return label ? <Field label={label} hint={hint} className={wrap}>{el}</Field> : el; };
export const Textarea = ({ label, hint, wrap, className, ...p }) => { const el = <textarea rows={4} className={cx(field, "py-2.5", className)} {...p} />; return label ? <Field label={label} hint={hint} className={wrap}>{el}</Field> : el; };
export const Select = ({ label, hint, wrap, className, children, ...p }) => { const el = <select className={cx(field, "h-11 pr-8", className)} {...p}>{children}</select>; return label ? <Field label={label} hint={hint} className={wrap}>{el}</Field> : el; };

export function Toggle({ checked, onChange, label, hint, disabled }) {
  return (
    <label className={cx("flex items-start gap-3", disabled ? "opacity-50" : "cursor-pointer")}>
      <input type="checkbox" role="switch" className="peer sr-only" checked={!!checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative mt-0.5 h-6 w-10 shrink-0 rounded-full bg-slate-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-brand-teal-dark peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-orange" aria-hidden />
      <span className={label ? "" : "sr-only"}><span className="text-sm font-medium text-slate-800">{label || "On"}</span>{hint && <span className="block text-xs text-slate-500">{hint}</span>}</span>
    </label>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); onClose(); } }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
      className={cx("m-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 text-left text-slate-900 shadow-2xl backdrop:bg-slate-950/50 open:animate-fade", wide ? "max-w-3xl" : "max-w-lg")}>
      {open && (
        <div className="flex max-h-[88dvh] flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4"><h2 id={id} className="text-base font-semibold">{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="-mr-1 grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button></header>
          <div className="relative overflow-y-auto p-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}

// useConfirm: const [dialog, ask] = useConfirm(); await ask({title, text, action, danger, reason})
// It resolves to null when cancelled, or to the typed reason (or true).
export function useConfirm() {
  const [q, setQ] = useState(null);
  const [text, setText] = useState("");
  const ask = useCallback((o) => new Promise((resolve) => { setText(""); setQ({ ...o, resolve }); }), []);
  const close = (v) => { q?.resolve(v); setQ(null); };
  const dialog = (
    <Modal open={!!q} onClose={() => close(null)} title={q?.title}>
      <form onSubmit={(e) => { e.preventDefault(); close(q.reason ? text.trim() : true); }}>
        {q?.text && <p className="text-sm leading-relaxed text-slate-600">{q.text}</p>}
        {q?.reason && <Textarea wrap="mt-4" label={q.reason} required maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />}
        <div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={() => close(null)}>Go back</Button><Button type="submit" variant={q?.danger ? "danger" : "navy"}>{q?.action || "Confirm"}</Button></div>
      </form>
    </Modal>
  );
  return [dialog, ask];
}

export function ImageInput({ label, value, onChange, hint, wide }) {
  const [busy, run] = useAction();
  return (
    <div>
      <span className="mb-1.5 block text-[0.8125rem] font-medium text-slate-700">{label}</span>
      <div className="flex items-center gap-3">
        <label className={cx("relative grid cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 transition focus-within:border-brand-orange hover:border-brand-orange", wide ? "h-24 w-48" : "h-24 w-24")}>
          {value ? <Img src={value} alt="" sizes="200px" /> : busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-6 w-6" aria-hidden />}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label={label} className="absolute inset-0 cursor-pointer opacity-0" disabled={busy}
            onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const r = await run(() => uploadImage(f)); if (r) onChange(r.url); }} />
        </label>
        <div className="text-xs text-slate-500">{hint || "JPG, PNG or WebP, up to 5 MB"}{value && <button type="button" onClick={() => onChange("")} className="mt-1 block font-medium text-red-600 hover:underline">Remove</button>}</div>
      </div>
    </div>
  );
}

/* ── Tables ───────────────────────────────────────────────────────────── */

export function Pager({ page, pages, total, onPage }) {
  if (pages <= 1) return total ? <p className="px-5 py-3.5 text-xs text-slate-500">{total} in total</p> : null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 px-5 py-3 text-sm text-slate-600">
      <span className="tnum">Page {page} of {pages}<span className="hidden sm:inline"> · {total} in total</span></span>
      <span className="flex gap-1.5">
        <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
      </span>
    </nav>
  );
}

// Table: columns are [heading, render, options]. The first column is the title on phones.
export function Table({ columns, rows, empty, onRow }) {
  if (!rows.length) return <Empty {...empty} />;
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-slate-100 bg-slate-50/60 text-xs text-slate-500">{columns.map(([h, , o], i) => <th key={i} scope="col" className={cx("whitespace-nowrap px-4 py-3 font-medium first:pl-5 last:pr-5", o?.right && "text-right")}>{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, n) => <tr key={r.id || r.phone || n} onClick={onRow ? (e) => { if (!e.target.closest("a,button,input,select,label")) onRow(r); } : undefined} className={cx("transition hover:bg-slate-50/70", onRow && "cursor-pointer")}>{columns.map(([, f, o], i) => <td key={i} className={cx("px-4 py-3 align-middle first:pl-5 last:pr-5", o?.right && "text-right tnum", o?.nowrap && "whitespace-nowrap")}>{f(r)}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-slate-100 md:hidden">
        {rows.map((r, n) => (
          <li key={r.id || r.phone || n} className="p-4">
            <div className="text-sm">{columns[0][1](r)}</div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">{columns.slice(1).filter(([h]) => h).map(([h, f], i) => <div key={i} className="min-w-0"><dt className="text-xs text-slate-500">{h}</dt><dd className="mt-0.5 min-w-0 break-words">{f(r)}</dd></div>)}</dl>
            {columns.filter(([h]) => !h).map(([, f], i) => <div key={i} className="mt-3 flex justify-end">{f(r)}</div>)}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Tabs({ value, onChange, items }) {
  return <div role="group" aria-label="Filter" className="no-scrollbar -mx-1 flex max-w-full gap-1 overflow-x-auto px-1 py-1">{items.map(([v, l]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={cx("h-9 shrink-0 rounded-full px-4 text-[0.8125rem] font-medium transition", value === v ? "bg-brand-navy text-white" : "bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:text-slate-900")}>{l}</button>)}</div>;
}

// List is a searchable, filterable, paginated table bound to one endpoint.
export function List({ path, columns, tabs, tabKey = "status", search, empty, extra, onRow, reloadRef }) {
  const [tab, setTab] = useState(tabs ? tabs[0][0] : "");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setTerm(q.trim()); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);
  const params = new URLSearchParams();
  if (tab) params.set(tabKey, tab);
  if (term) params.set("q", term);
  if (page > 1) params.set("page", page);
  const res = useApi(path + (path.includes("?") ? "&" : "?") + params);
  useEffect(() => { if (reloadRef) reloadRef.current = res.reload; });
  const d = res.data;
  return (
    <>
      {(tabs || search || extra) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {tabs ? <Tabs value={tab} onChange={(v) => { setTab(v); setPage(1); }} items={tabs} /> : <span />}
          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:[&_select]:w-auto">{search && <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={search} aria-label={search} className={cx(field, "h-10 min-w-0 flex-1 rounded-full sm:w-64 sm:flex-none")} />}{extra}</div>
        </div>
      )}
      <Card pad={false} className="overflow-hidden">
        {res.error ? <Failed error={res.error} retry={res.reload} /> : !d ? <Loading /> : (
          <div className={cx("transition-opacity", res.loading && "opacity-50")}>
            <Table columns={columns} rows={d.items} onRow={onRow} empty={term || tab ? { title: "No matches", text: "Try another filter or search." } : empty} />
            <div className="border-t border-slate-100"><Pager page={d.page} pages={d.pages} total={d.total} onPage={setPage} /></div>
          </div>
        )}
      </Card>
    </>
  );
}
