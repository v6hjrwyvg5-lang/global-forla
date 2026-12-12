import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "../login/AuthForm";

export const metadata: Metadata = { title: "สมัครสมาชิก" };
export default function RegisterPage() {
  return <Suspense><AuthForm mode="register" /></Suspense>;
}
