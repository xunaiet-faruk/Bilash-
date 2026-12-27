"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MailX } from "lucide-react";
import { Button, Empty, useAction } from "../ui";
import { post } from "@/app/lib/api";

// It waits for a click, because some mail apps open every link in an email on their own.
export default function Unsubscribe() {
  const token = useSearchParams().get("token");
  const [done, setDone] = useState(false);
  const [busy, run] = useAction();
  if (!token) return <Empty icon={MailX} title="This link is not complete" text="Copy the whole link from the email, or change this in your profile." />;
  if (done) return <Empty icon={MailX} title="You're unsubscribed" text="No more offers or reminders. We'll still email you about your own orders."><Button href="/">Back to the shop</Button></Empty>;
  return <Empty icon={MailX} title="Stop offers and reminders?" text="We'll still email you about your own orders."><Button busy={busy} onClick={async () => { if (await run(() => post("/unsubscribe", { token }))) setDone(true); }}>Unsubscribe</Button></Empty>;
}
