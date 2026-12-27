import { Suspense } from "react";
import AuthPage from "../component/auth/AuthPage";
export const metadata = { title: "Create an account", robots: { index: false } };
export default function Page() { return <Suspense><AuthPage key="register" mode="register" /></Suspense>; }
