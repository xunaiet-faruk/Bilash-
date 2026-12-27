"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../providers";
import { Button, useAction } from "../ui";
import { PARTNER_TERMS, docPath } from "@/app/lib/partners";
import { post } from "@/app/lib/api";

// PartnerNotice tells a vendor or reseller that their account is suspended, or that they
// still have to accept the current terms. A suspended account can only open the pages in OPEN.
const OPEN = /\/(guide|support|notifications)(\/|$)/;

export default function PartnerNotice({ kind, children }) {
  const path = usePathname();
  const { user, reload } = useAuth();
  const [busy, run] = useAction();
  const mine = user[kind];
  if (!mine) return children;
  if (mine.status === "SUSPENDED" || mine.status === "REJECTED") return <><div role="alert" className="mb-6 rounded-2xl bg-red-50 p-5 text-sm leading-relaxed text-red-800"><p className="font-semibold">Your {kind} account is suspended</p>{mine.reason && <p className="mt-1">{mine.reason}</p>}<p className="mt-1">You can&apos;t use the dashboard until this is settled. <Link href="/account/support" className="font-semibold underline">Contact support</Link></p></div>{OPEN.test(path) && children}</>;
  if (mine.agreed !== false) return children;
  return <><div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-amber-50 p-5 text-sm leading-relaxed text-amber-950"><div><p className="font-semibold">Please read and accept our {kind} terms</p><p className="mt-1">Read the <Link href={docPath(kind, "terms")} target="_blank" className="font-semibold underline">terms</Link> and the <Link href={docPath(kind, "privacy")} target="_blank" className="font-semibold underline">privacy policy</Link> first.</p></div><Button size="sm" variant="navy" busy={busy} onClick={() => run(async () => { await post("/me/agreement", { kind, terms_version: PARTNER_TERMS }); await reload(); }, "Thank you, that's saved")}>I have read and accept</Button></div>{children}</>;
}
