"use client";

import { usePathname } from "next/navigation";
import Navbar from "./shop/Navbar";
import Footer from "./shop/Footer";
import CartDrawer from "./shop/CartDrawer";

const BARE = /^\/(login|register|forgot-password|admin|vendor\/dashboard|reseller\/dashboard)(\/|$)/;

export default function AppShell({ children }) {
  if (BARE.test(usePathname())) return children;
  return <><Navbar /><main id="main" className="flex-1">{children}</main><Footer /><CartDrawer /></>;
}
