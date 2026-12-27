import { NextResponse } from "next/server";

// The API sees every request coming from this server. Pass on who the visitor is, signed
// with a shared secret, so its limits count each visitor and not the whole shop together.
export function proxy(request) {
  const headers = new Headers(request.headers);
  headers.delete("x-client-ip");
  headers.delete("x-proxy-secret");
  // X-Real-IP is set by Vercel and by our nginx. Otherwise the last hop is the only one that can't be faked.
  const ip = headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  if (process.env.PROXY_SECRET && ip) {
    headers.set("x-client-ip", ip);
    headers.set("x-proxy-secret", process.env.PROXY_SECRET);
  }
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/api/v1/:path*" };
