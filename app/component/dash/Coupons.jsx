"use client";

import { useRef, useState } from "react";
import { BadgePercent, Eye, Megaphone, Pencil, Plus, Power, Search, Shuffle, X } from "lucide-react";
import { Badge, Button, Field, Input, List, Modal, PageHead, Select, Status, Table, Thumb, Toggle, cx, useAction, useApi, useConfirm } from "../ui";
import { Act } from "./Catalog";
import { couponOffer } from "../shop/CouponCard";
import { dateTime, fromInput, num, taka, toInput } from "@/app/lib/format";
import { api, post, put } from "@/app/lib/api";

const live = (r, s, e) => { const n = Date.now(); return !r.is_active ? ["Off", "slate"] : r[e] && new Date(r[e]) < n ? ["Ended", "slate"] : r[s] && new Date(r[s]) > n ? ["Scheduled", "blue"] : ["Running", "green"]; };
export const Live = ({ r, s = "starts_at", e = "ends_at" }) => { const [l, t] = live(r, s, e); return <Badge tone={t}>{l}</Badge>; };

// Picker searches a list and collects chosen {id, title, image, sub}.
export function Picker({ label, find, path, map = (x) => x, value, onChange, note }) {
  const [q, setQ] = useState("");
  const r = useApi(path(encodeURIComponent(q)));
  const all = (r.data?.items || r.data || []).map(map);
  const has = (id) => value.some((p) => p.id === id);
  const rest = all.filter((p) => !has(p.id) && p.title.toLowerCase().includes(r.data?.items ? "" : q.toLowerCase()));
  return (
    <div>
      <Field label={`${label} (${value.length})`}><span className="relative block"><Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" /><Input type="search" aria-label={find} placeholder={find} className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} /></span></Field>
      {value.length > 0 && <ul className="mt-3 flex max-h-40 flex-wrap gap-2 overflow-y-auto">{value.map((p) => <li key={p.id} className="flex max-w-full items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-1 text-xs"><Thumb src={p.image} name={p.title} className="h-7 w-7 rounded-full" /><span className="max-w-36 truncate">{p.title}</span><button type="button" aria-label={`Remove ${p.title}`} onClick={() => onChange(value.filter((x) => x.id !== p.id))} className="grid h-7 w-7 place-items-center rounded-full hover:bg-slate-200"><X className="h-3.5 w-3.5" /></button></li>)}</ul>}
      <ul className="mt-3 max-h-52 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
        {rest.map((p) => <li key={p.id}><button type="button" onClick={() => onChange([...value, p])} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50"><Thumb src={p.image} name={p.title} className="h-9 w-9 text-xs" /><span className="min-w-0 flex-1"><span className="block truncate">{p.title}</span>{p.sub && <span className="block truncate text-xs text-slate-500">{p.sub}</span>}</span>{p.price != null && <span className="text-slate-600">{taka(p.price)}</span>}<Plus className="h-4 w-4 shrink-0" /></button></li>)}
        {r.data && !rest.length && <li className="px-3 py-4 text-sm text-slate-500">{q ? "No matches" : "Nothing more to add"}</li>}{r.error && <li className="px-3 py-4 text-sm text-red-700">{r.error.message}</li>}
      </ul>
      {note && <p className="mt-1.5 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

const product = (p) => ({ id: p.id, title: p.title, image: p.image, price: p.price });
const SCOPE = {
  PRODUCT: { label: "Products", find: "Find products", map: product },
  CATEGORY: { label: "Categories", find: "Find categories", path: () => "/admin/categories", map: (c) => ({ id: c.id, title: c.name, image: c.image_url }), note: "Includes everything inside these categories." },
  SELLER: { label: "Stores", find: "Find stores", path: (q) => `/admin/vendors?status=APPROVED&q=${q}`, map: (s) => ({ id: s.user_id, title: s.store_name, image: s.logo_url }) },
};
const SHOWN = { PUBLIC: ["Everyone", "green"], PERSONAL: ["Only people who can use it", "blue"], HIDDEN: ["Not shown", "slate"] };

const Choice = ({ name, value, now, onChange, disabled, title, text }) => (
  <label className={cx("flex gap-3 rounded-xl border p-3.5 transition", disabled ? "opacity-50" : "cursor-pointer", now === value ? "border-brand-orange bg-orange-50/60 ring-1 ring-brand-orange" : "border-slate-300 hover:border-slate-400")}>
    <input type="radio" name={name} checked={now === value} disabled={disabled} onChange={() => onChange(value)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand-orange-dark" />
    <span><span className="block text-sm font-semibold">{title}</span><span className="block text-xs text-slate-600">{text}</span></span>
  </label>
);
const Part = ({ title, children }) => <fieldset className="border-t border-slate-100 pt-5"><legend className="float-left mb-3 w-full text-sm font-semibold text-slate-900">{title}</legend><div className="clear-both">{children}</div></fieldset>;

function who(c) {
  if (c.audience === "NEW") return "First order only";
  if (c.audience === "SELECTED") return `${num(c.people_count)} chosen ${c.people_count === 1 ? "customer" : "customers"}`;
  if (c.audience !== "RULE") return "Any customer";
  return [c.min_orders > 0 && `${c.min_orders}+ delivered ${c.min_orders === 1 ? "order" : "orders"}`, c.min_spent > 0 && `spent ${taka(c.min_spent)}+`, c.inactive_days > 0 && `no order in ${c.inactive_days} days`].filter(Boolean).join(", ");
}
const covers = (c) => { const t = c.targets || []; return c.applies_to === "ALL" ? (c.store ? "Whole store" : "Everything") : `${t.slice(0, 2).join(", ")}${t.length > 2 ? ` and ${t.length - 2} more` : ""}`; };

function Editor({ first, kind, onClose, onSaved }) {
  const admin = kind === "admin", base = `/${kind}`;
  const [v, setV] = useState(first);
  const [busy, run] = useAction();
  const set = (p) => setV((x) => ({ ...x, ...p }));
  const on = (k) => ({ value: v[k] ?? "", onChange: (e) => set({ [k]: e.target.value }) });
  const n = (k) => Number(v[k] || 0);
  const scope = SCOPE[v.applies_to];
  const path = scope?.path || ((q) => (admin ? `/admin/products?status=APPROVED&limit=20&q=${q}` : `${base}/coupon-products?q=${q}`));
  const save = async (e) => {
    e.preventDefault();
    const b = { code: v.code, name: v.name, type: v.type, value: n("value"), cap: n("cap"), min_order: n("min_order"), max_uses: n("max_uses"), max_per_user: n("max_per_user"), is_active: v.is_active, starts_at: fromInput(v.starts_at), expires_at: fromInput(v.expires_at), visibility: v.visibility, audience: v.audience, min_orders: n("min_orders"), min_spent: n("min_spent"), inactive_days: n("inactive_days"), applies_to: v.applies_to, items: v.items.map((x) => x.id), people: v.people.map((x) => x.id) };
    const r = await run(() => (v.id ? put(`${base}/coupons/${v.id}`, b) : post(`${base}/coupons`, b)), "Coupon saved");
    if (r) onSaved(v.tell && v.is_active ? r.id : null);
  };
  return (
    <Modal wide open onClose={onClose} title={v.id ? "Edit coupon" : "Add coupon"}>
      <form className="space-y-6" onSubmit={save}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Code"><span className="flex gap-2"><Input required aria-label="Code" pattern="[A-Za-z0-9]{3,30}" title="3 to 30 letters and numbers" className="uppercase" {...on("code")} /><Button variant="outline" size="icon" className="!h-11 !w-11" aria-label="Make a random code" title="Make a random code" onClick={() => set({ code: Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("") })}><Shuffle className="h-4 w-4" /></Button></span></Field>
          <Input label="Name customers see" required maxLength={100} placeholder="Eid offer" {...on("name")} />
          <Select label="Type" {...on("type")}><option value="PERCENTAGE">Percent off</option><option value="FLAT">Amount off</option>{admin && <option value="FREE_SHIPPING">Free delivery</option>}</Select>
          {v.type !== "FREE_SHIPPING" && <Input label={v.type === "FLAT" ? "Amount (৳)" : "Percent"} type="number" required min="1" max={v.type === "FLAT" ? undefined : 90} step="0.01" {...on("value")} />}
          {v.type === "PERCENTAGE" && <Input label="Largest discount (৳)" type="number" min="0" hint="Empty for no limit" {...on("cap")} />}
          <Input label="Smallest order (৳)" type="number" min="0" hint="Counts only the items this coupon covers" {...on("min_order")} />
        </div>
        {!admin && <p className="rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900">{kind === "vendor" ? "You pay for this discount. It comes off what you earn, and commission is charged on the lower price. It doesn't apply when a reseller sells your product." : "You pay for this discount from your own profit, so it can never be more than your profit on the item."}</p>}

        <Part title="Who can use it">
          <div className="grid gap-3 sm:grid-cols-2">
            {[["ALL", "Any customer", "Everyone who has the code"], ["NEW", "First order only", admin ? "Customers who have never ordered" : "Customers who have never bought from your store"], admin && ["SELECTED", "Chosen customers", "Only the people you pick"], ["RULE", "Customers who meet a condition", admin ? "By orders, spending or time away" : "By orders from your store or time away"]].filter(Boolean).map(([k, a, b]) => <Choice key={k} name="audience" value={k} now={v.audience} title={a} text={b} onChange={(x) => set({ audience: x, visibility: x === "SELECTED" && v.visibility === "PUBLIC" ? "PERSONAL" : v.visibility })} />)}
          </div>
          {v.audience === "RULE" && <div className="mt-4 grid gap-4 sm:grid-cols-3"><Input label="Delivered orders, at least" type="number" min="0" {...on("min_orders")} />{admin && <Input label="Total spent, at least (৳)" type="number" min="0" {...on("min_spent")} />}<Input label="No order for (days)" type="number" min="0" hint="To bring people back" {...on("inactive_days")} /><p className="text-xs text-slate-600 sm:col-span-3">A customer must meet every condition you fill in.</p></div>}
          {v.audience === "SELECTED" && <div className="mt-4"><Picker label="Customers" find="Find by name, email or phone" path={(q) => `/admin/users?status=ACTIVE&limit=20&q=${q}`} map={(u) => ({ id: u.id, title: u.name || u.email || u.phone, sub: u.sub || [u.email || u.phone, u.orders != null && `${u.orders} orders, ${taka(u.spent)} spent`].filter(Boolean).join(" · "), image: u.photo })} value={v.people} onChange={(people) => set({ people })} /></div>}
        </Part>

        <Part title="Who can see it">
          <div className="grid gap-3 sm:grid-cols-3">
            <Choice name="visibility" value="PUBLIC" now={v.visibility} disabled={v.audience === "SELECTED"} onChange={(x) => set({ visibility: x })} title="Everyone" text={admin ? "On the public Coupons page" : "On your store page and the Coupons page"} />
            <Choice name="visibility" value="PERSONAL" now={v.visibility} onChange={(x) => set({ visibility: x })} title="Only people who can use it" text="In their account and at checkout" />
            <Choice name="visibility" value="HIDDEN" now={v.visibility} onChange={(x) => set({ visibility: x })} title="Nobody" text="You share the code yourself" />
          </div>
        </Part>

        <Part title="What it covers">
          <Select aria-label="What it covers" value={v.applies_to} onChange={(e) => set({ applies_to: e.target.value, items: [] })}><option value="ALL">{admin ? "Everything in the shop" : "Everything in my store"}</option><option value="PRODUCT">Chosen products</option>{admin && <><option value="CATEGORY">Chosen categories</option><option value="SELLER">Chosen stores</option></>}</Select>
          {scope && <div className="mt-4"><Picker key={v.applies_to} {...scope} path={path} value={v.items} onChange={(items) => set({ items })} /></div>}
        </Part>

        <Part title="Limits and dates">
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Total uses" type="number" min="0" hint="Empty for no limit" {...on("max_uses")} /><Input label="Uses per customer" type="number" min="1" required {...on("max_per_user")} /><Input label="Starts" type="datetime-local" {...on("starts_at")} /><Input label="Ends" type="datetime-local" hint="Empty for no end date" {...on("expires_at")} /></div>
        </Part>
        <div className="space-y-4 border-t border-slate-100 pt-5"><Toggle label="Active" checked={v.is_active} onChange={(x) => set({ is_active: x })} />{!v.told_at && <Toggle label="Tell customers after saving" hint={admin ? "Sends a notification and an email to everyone who can use it. Once only." : "Sends a notification and an email to past customers who can use it. Once only."} checked={v.tell} onChange={(x) => set({ tell: x })} />}</div>
        <Button type="submit" busy={busy} className="w-full">Save coupon</Button>
      </form>
    </Modal>
  );
}

function Uses({ data, admin, onClose }) {
  const c = data.coupon;
  return <Modal wide open onClose={onClose} title={`${c.code}: who used it`}><dl className="mb-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">{[["Offer", couponOffer(c)], ["Used", `${c.used}${c.max_uses ? ` of ${c.max_uses}` : ""}`], ["Discount given", taka(c.given)], ["Can be used by", who(c)]].map(([a, b]) => <div key={a}><dt className="text-xs text-slate-500">{a}</dt><dd className="mt-0.5 font-semibold">{b}</dd></div>)}</dl>
    <div className="overflow-hidden rounded-xl border border-slate-200"><Table rows={data.uses.map((u) => ({ ...u, id: u.order_id }))} empty={{ icon: BadgePercent, title: "Not used yet" }} columns={[["Customer", (u) => u.customer], ["Order", (u) => u.number], admin && ["Total", (u) => taka(u.total), { right: true }], ["Discount", (u) => taka(u.discount), { right: true }], ["Status", (u) => <Status value={u.status} />], ["When", (u) => dateTime(u.used_at)]].filter(Boolean)} /></div>{data.uses.length === 100 && <p className="mt-3 text-xs text-slate-500">Showing the latest 100.</p>}</Modal>;
}

export default function Coupons({ kind }) {
  const admin = kind === "admin", base = `/${kind}`;
  const list = useRef(null);
  const [edit, setEdit] = useState(null);
  const [uses, setUses] = useState(null);
  const [busy, run] = useAction();
  const [dialog, ask] = useConfirm();
  const open = (c, use) => run(async () => {
    const d = await api(`${base}/coupons/${c.id}`);
    if (use) setUses({ ...d, uses: d.uses || [] });
    else setEdit({ ...d.coupon, starts_at: toInput(d.coupon.starts_at), expires_at: toInput(d.coupon.expires_at), items: d.coupon.items || [], people: d.coupon.people || [] });
  });
  const tell = async (id) => { const r = await run(() => post(`${base}/coupons/${id}/tell`)); if (r) { await run(async () => {}, `Sent to ${num(r.sent)} ${r.sent === 1 ? "customer" : "customers"}`); } list.current(); };
  const mine = (c) => !admin || !c.owner_kind;
  return (
    <>
      <PageHead title="Coupons" text={admin ? "Choose who can use each code, who can see it and what it covers." : "Offer your own discounts. You choose who can use them and who can see them."}><Button onClick={() => setEdit({ code: "", name: "", type: "PERCENTAGE", value: 10, max_per_user: 1, is_active: true, audience: "ALL", visibility: "PUBLIC", applies_to: "ALL", items: [], people: [] })}><Plus className="h-4 w-4" />Add coupon</Button></PageHead>{dialog}
      <List reloadRef={list} path={`${base}/coupons`} search="Code or name" tabKey="by" tabs={admin ? [["", "All"], ["shop", "By the shop"], ["stores", "By stores"]] : undefined} empty={{ icon: BadgePercent, title: "No coupons yet" }} columns={[
        ["Code", (c) => <><b className="font-mono">{c.code}</b><span className="block max-w-48 truncate text-xs text-slate-500">{c.name}{c.store && admin && `, ${c.store}`}</span></>],
        ["Offer", (c) => <div className="md:min-w-32">{couponOffer(c)}{c.min_order > 0 && <span className="block text-xs text-slate-500">Over {taka(c.min_order)}</span>}</div>],
        ["Who can use it", who], ["Shown to", (c) => <Badge tone={SHOWN[c.visibility][1]}>{SHOWN[c.visibility][0]}</Badge>], ["Covers", covers],
        ["Used", (c) => <>{c.used}{c.max_uses ? ` of ${c.max_uses}` : ""}{c.given > 0 && <span className="block text-xs text-slate-500">{taka(c.given)} given</span>}</>, { right: true }],
        ["Status", (c) => <><Live r={c} e="expires_at" />{c.expires_at && <span className="mt-1 block whitespace-nowrap text-xs text-slate-500">Ends {dateTime(c.expires_at)}</span>}</>],
        ["", (c) => <div className="flex justify-end"><Act icon={Eye} label={`Who used ${c.code}`} disabled={busy} onClick={() => open(c, true)} />{mine(c) && !c.told_at && live(c, "starts_at", "expires_at")[0] === "Running" && <Act icon={Megaphone} label={`Tell customers about ${c.code}`} disabled={busy} onClick={async () => { if (await ask({ title: `Tell customers about ${c.code}?`, text: "Everyone who can use it gets a notification, and an email if they accept offers. This can be done once.", action: "Send" })) tell(c.id); }} />}<Act icon={Power} label={c.is_active ? `Turn off ${c.code}` : `Turn on ${c.code}`} disabled={busy} onClick={async () => { if (await run(() => put(`${base}/coupons/${c.id}/active`, { is_active: !c.is_active }), c.is_active ? "Coupon turned off" : "Coupon turned on")) list.current(); }} />{mine(c) && <Act icon={Pencil} label={`Edit ${c.code}`} disabled={busy} onClick={() => open(c)} />}</div>],
      ]} />
      {edit && <Editor first={edit} kind={kind} onClose={() => setEdit(null)} onSaved={(id) => { setEdit(null); if (id) tell(id); else list.current(); }} />}
      {uses && <Uses data={uses} admin={admin} onClose={() => setUses(null)} />}
    </>
  );
}
