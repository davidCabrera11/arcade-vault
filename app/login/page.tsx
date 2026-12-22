import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm, type AuthTab } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

type SearchParams = PageProps<"/login">["searchParams"];

async function AuthFormFromUrl({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { tab } = await searchParams;
  const initialTab: AuthTab = tab === "crear" ? "up" : "in";
  // La key evita que el formulario conserve el tab anterior al cambiar la URL.
  return <AuthForm key={initialTab} initialTab={initialTab} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<div className="av-auth-wrap" />}>
      <AuthFormFromUrl searchParams={searchParams} />
    </Suspense>
  );
}
