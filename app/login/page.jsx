import { Suspense } from "react";
import AuthPage from "../component/auth/AuthPage";
export const metadata = { title: "Sign in", robots: { index: false } };
export default function Page() { return <Suspense><AuthPage key="login" mode="login" /></Suspense>; }
