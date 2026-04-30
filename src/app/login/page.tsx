"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { LockKeyhole, Repeat2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/session", { credentials: "include" })
      .then((response) => (response.ok ? response.json() : undefined))
      .then((payload: { data?: { isAdmin?: boolean } } | undefined) => {
        if (active && payload?.data?.isAdmin) {
          router.replace("/admin");
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    await authClient.signOut().catch(() => undefined);

    const result =
      mode === "login"
        ? await authClient.signIn.email({ email, password, rememberMe: true })
        : await authClient.signUp.email({ name, email, password });

    setIsSubmitting(false);

    if (result.error) {
      setError(result.error.message ?? "Authentication failed");
      return;
    }

    const sessionResponse = await fetch("/api/session", { credentials: "include" }).catch(() => undefined);
    const sessionPayload = sessionResponse?.ok
      ? ((await sessionResponse.json()) as { data?: { isAdmin?: boolean } })
      : undefined;
    const destination = sessionPayload?.data?.isAdmin ? "/admin" : next;

    router.replace(destination);
    router.refresh();
  }

  return (
    <main className="grid min-h-screen bg-slate-100 lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center bg-brand-ink px-6 py-10 text-white sm:px-10 lg:px-16">
        <div className="max-w-xl">
          <span className="grid size-12 place-items-center rounded bg-brand-blue text-white">
            <Repeat2 className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-3xl font-bold leading-tight sm:text-5xl">
            Loop is protected by real authentication.
          </h1>
          <p className="mt-5 text-lg leading-8 text-blue-100">
            Sign in to access customer booking flows, admin dashboards, and API-backed inventory.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-10">
        <form
          autoComplete="off"
          className="w-full max-w-md rounded border border-slate-200 bg-white p-6 shadow-sm"
          onSubmit={submit}
        >
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded bg-blue-50 text-brand-blue">
              <LockKeyhole className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Secure access</p>
              <h2 className="text-2xl font-bold text-brand-ink">
                {mode === "login" ? "Sign in" : "Create account"}
              </h2>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 rounded bg-slate-100 p-1">
            {(["login", "register"] as const).map((item) => (
              <button
                className={`rounded px-3 py-2 text-sm font-bold ${
                  mode === item ? "bg-white text-brand-blue shadow-sm" : "text-slate-600"
                }`}
                key={item}
                onClick={() => setMode(item)}
                type="button"
              >
                {item === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>
          {mode === "register" ? (
            <label className="mt-5 grid gap-2">
              <span className="text-sm font-bold text-slate-600">Full name</span>
              <input
                autoComplete="off"
                className="rounded border border-slate-200 px-3 py-3"
                name="loop_register_name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
          ) : null}
          <label className="mt-5 grid gap-2">
            <span className="text-sm font-bold text-slate-600">Email</span>
            <input
              autoComplete="off"
              className="rounded border border-slate-200 px-3 py-3"
              name="loop_login_email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="mt-4 grid gap-2">
            <span className="text-sm font-bold text-slate-600">Password</span>
            <input
              autoComplete="new-password"
              className="rounded border border-slate-200 px-3 py-3"
              minLength={8}
              name="loop_login_password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error ? (
            <p className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </p>
          ) : null}
          <button
            className="mt-6 w-full rounded bg-brand-blue px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-slate-100 p-6 text-slate-600">
          Loading secure access...
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
