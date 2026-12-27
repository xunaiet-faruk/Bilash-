import { AccountShell as Shell } from "@/app/component/dash/Shell";

export const metadata = { robots: { index: false } };
export default function Layout({ children }) { return <Shell>{children}</Shell>; }
