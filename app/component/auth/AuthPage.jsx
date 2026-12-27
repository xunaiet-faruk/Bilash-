"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, ShieldCheck, Truck, Wallet } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { homeFor, useAuth, useSite } from "../providers";
import { Button, Input, cx, field, useAction } from "../ui";
import { post, put } from "@/app/lib/api";

// Only paths on this site are followed after sign-in.
const safe = (n) => (n && /^\/(?![/\\])/.test(n) ? n : null);

export const Password = ({ label = "Password", hint, ...p }) => {
  const [show, setShow] = useState(false);
  return <label className="block"><span className="mb-1.5 block text-[0.8125rem] font-medium text-slate-700">{label}</span><span className="relative block"><input type={show ? "text" : "password"} required className={cx(field, "h-11 pr-12")} {...p} /><button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-0.5 grid h-10 w-10 place-items-center text-slate-500 hover:text-slate-800">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span>{hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}</label>;
};

export const strong = (p) => p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p);
const RULE = "At least 8 characters, with a capital letter, a small letter and a number";

export default function AuthPage({ mode }) {
  const site = useSite();
  const router = useRouter();
  const sp = useSearchParams();
  const { user, ready, signIn } = useAuth();
  const [busy, run] = useAction();
  const [way, setWay] = useState("password");
  const [step, setStep] = useState(0);
  const [dev, setDev] = useState("");
  const [v, setV] = useState({ name: "", email: "", phone: "", password: "", target: "", code: "" });
  const next = safe(sp.get("next"));
  const on = (k) => ({ value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  useEffect(() => { if (ready && user) router.replace(next || homeFor(user)); }, [ready, user, next, router]);
  const q = next ? `?next=${encodeURIComponent(next)}` : "";

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (mode === "register") { if (!strong(v.password)) throw new Error(RULE); return signIn(await post("/auth/email/register", { email: v.email, phone: v.phone, password: v.password, full_name: v.name })); }
      if (way === "password") return signIn(await post("/auth/email/login", { email: v.email, password: v.password }));
      if (step === 0) { const r = await post("/auth/otp/send", { target: v.target.trim() }); setDev(r.dev_otp || ""); return setStep(1); }
      return signIn(await post("/auth/otp/verify", { target: v.target.trim(), otp_code: v.code.trim() }));
    });
  };
  const reset = (e) => {
    e.preventDefault();
    run(async () => {
      if (step === 0) { const r = await post("/auth/password/reset-request", { email: v.email }); setDev(r?.dev_otp || ""); return setStep(1); }
      if (!strong(v.password)) throw new Error(RULE);
      await put("/auth/password/reset", { email: v.email, otp_code: v.code.trim(), new_password: v.password });
      return router.push("/login?reset=1");
    });
  };
  const title = { login: "Welcome back", register: "Create your account", forgot: "Reset your password" }[mode];
  const Code = <><Input label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="\d{6}" required autoFocus {...on("code")} className="text-center text-lg tracking-[0.4em]" />{dev && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Test mode, no message was sent. Your code is <b>{dev}</b></p>}</>;
  return (
    <main id="main" className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand-navy p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-orange/25 blur-[6.875rem]" /><div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-brand-teal/20 blur-[6.875rem]" />
        <Link href="/" className="relative w-fit rounded-2xl bg-white p-3"><Image src="/images/logo-trim.png" alt={`${site.site_name} home`} width={317} height={185} className="h-14 w-auto" /></Link>
        <div className="relative max-w-md"><p className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">Everything you need, from stores you can trust.</p><ul className="mt-10 space-y-5 text-[0.9375rem] text-slate-200">{[[Truck, "Delivery in all 64 districts"], [ShieldCheck, "Sellers are paid only after you receive your order"], [Wallet, "Refunds go straight to your wallet"]].map(([I, t]) => <li key={t} className="flex items-center gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10"><I className="h-5 w-5" /></span>{t}</li>)}</ul></div>
        <p className="relative text-sm text-slate-300">© {new Date().getFullYear()} {site.site_name}</p>
      </aside>
      <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[25rem]">
          <Link href="/" className="mb-8 block w-fit lg:hidden"><Image src="/images/logo-trim.png" alt={`${site.site_name} home`} width={317} height={185} className="h-14 w-auto" /></Link>
          <h1 className="text-3xl font-bold tracking-tight text-brand-navy">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">{mode === "login" ? <>New here? <Link href={`/register${q}`} className={A}>Create an account</Link></> : mode === "register" ? <>Already have one? <Link href={`/login${q}`} className={A}>Sign in</Link></> : <>Remembered it? <Link href="/login" className={A}>Sign in</Link></>}</p>
          {sp.get("reset") && mode === "login" && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3.5 text-sm text-emerald-800">Password changed. Please sign in with the new one.</p>}
          {sp.get("error") && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3.5 text-sm text-red-700">Google sign-in didn&apos;t finish. Please try again or use your email.</p>}
          {mode === "forgot" ? (
            <form onSubmit={reset} className="mt-8 space-y-4">
              {step === 0 ? <Input label="Email" type="email" autoComplete="email" required {...on("email")} /> : <><p className="text-sm text-slate-600">If {v.email} has an account, a code is on its way.</p>{Code}<Password label="New password" autoComplete="new-password" hint={RULE} {...on("password")} /></>}
              <Button type="submit" size="lg" busy={busy} className="w-full">{step ? "Save new password" : "Send me a code"}</Button>
            </form>
          ) : <>
            {mode === "login" && <div role="group" aria-label="Sign-in method" className="mt-7 grid grid-cols-2 rounded-full bg-slate-100 p-1">{[["password", "Password"], ["code", "One-time code"]].map(([k, l]) => <button key={k} type="button" aria-pressed={way === k} onClick={() => { setWay(k); setStep(0); }} className={cx("h-9 rounded-full text-sm font-medium transition", way === k ? "bg-white text-slate-900 shadow-sm" : "text-slate-600")}>{l}</button>)}</div>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === "register" && <><Input label="Full name" autoComplete="name" required minLength={2} maxLength={100} {...on("name")} /><Input label="Mobile number" type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" required pattern="(\+?88)?01[3-9][0-9]{8}" title="An 11-digit Bangladeshi mobile number" {...on("phone")} /></>}
              {way === "password" ? <><Input label="Email" type="email" autoComplete="email" required {...on("email")} /><Password autoComplete={mode === "register" ? "new-password" : "current-password"} hint={mode === "register" ? RULE : undefined} {...on("password")} />{mode === "login" && <Link href="/forgot-password" className={cx(A, "block w-fit text-sm")}>Forgot password?</Link>}</> : step === 0 ? <Input label="Mobile number or email" autoComplete="username" required {...on("target")} /> : <><p className="text-sm text-slate-600">We sent a code to {v.target}. <button type="button" className={A} onClick={() => setStep(0)}>Change</button></p>{Code}</>}
              <Button type="submit" size="lg" busy={busy} className="w-full">{mode === "register" ? "Create account" : way === "code" && step === 0 ? "Send code" : "Sign in"}</Button>
            </form>
            {site.google && <><div className="my-6 flex items-center gap-4 text-xs text-slate-500 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200">or</div>
            <a href="/api/v1/auth/google" className="flex h-12 items-center justify-center gap-3 rounded-full border border-slate-300 text-sm font-semibold transition hover:bg-slate-50"><FcGoogle className="h-5 w-5" />Continue with Google</a></>}
          </>}
          <p className="mt-8 text-center text-xs leading-relaxed text-slate-500">By continuing you agree to the <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.</p>
        </div>
      </div>
    </main>
  );
}
const A = "font-semibold text-brand-orange-dark hover:underline";
