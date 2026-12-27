"use client";
import { useEffect } from "react";
import { Button } from "./component/ui";
export default function ErrorPage({ error, reset }) { useEffect(() => { console.error(error); }, [error]); return <div className="mx-auto max-w-lg px-4 py-28 text-center"><h1 className="text-2xl font-bold text-brand-navy">Something went wrong</h1><p className="mt-2 text-slate-600">We couldn&apos;t load this page. Please try again in a moment.</p><div className="mt-7 flex justify-center gap-3"><Button onClick={reset}>Try again</Button><Button href="/" variant="outline">Go home</Button></div></div>; }
