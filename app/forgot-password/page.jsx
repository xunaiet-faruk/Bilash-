import { Suspense } from "react";
import AuthPage from "../component/auth/AuthPage";
export const metadata = { title: "Reset your password", robots: { index: false } };
export default function Page() { return <Suspense><AuthPage key="forgot" mode="forgot" /></Suspense>; }
