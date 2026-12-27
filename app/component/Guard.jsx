"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, Lock } from "lucide-react";
import { homeFor, useAuth } from "./providers";
import { Button, Empty } from "./ui";

// Guard sends visitors to sign-in and shows a clear message for the wrong account type.
// The API checks every permission again; this is only for a better experience.
export default function Guard({ roles, children }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  const router = useRouter();
  useEffect(() => { if (ready && !user) router.replace(`/login?next=${encodeURIComponent(path)}`); }, [ready, user, path, router]);
  if (!ready || !user) return <div className="grid min-h-[60vh] w-full place-items-center" role="status" aria-label="Loading"><Loader2 className="h-7 w-7 animate-spin text-brand-orange" /></div>;
  if (roles && !roles.includes(user.role)) return <div className="grid min-h-dvh w-full place-items-center"><Empty icon={Lock} title="This area is for another account type" text="Your account doesn't have access to this page."><Button href={homeFor(user)}>Go to my account</Button></Empty></div>;
  return children;
}
