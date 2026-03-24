"use client";

import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { PacmanLoader } from "react-spinners";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await authClient.signIn.email({ email, password });
    if (error) {
      setError(error.message || "Connexion impossible.");
      setLoading(false);
    } else {
      router.push("/survey");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-6 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(59,130,246,0.2),transparent_35%),radial-gradient(circle_at_85%_90%,rgba(14,165,233,0.2),transparent_35%)]" />

      <section className="relative z-10 w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-7 text-white shadow-2xl backdrop-blur-xl">
        <h1 className="text-3xl font-bold tracking-tight">Connexion</h1>
        <p className="mt-2 text-sm text-blue-100/90">
          Connecte-toi pour acceder au vote en ligne.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-blue-50">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="john@email.com"
              required
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-white placeholder:text-slate-300 outline-none transition focus:border-blue-300 focus:bg-white/10 focus:ring-2 focus:ring-blue-300/40"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="text-sm font-medium text-blue-50"
            >
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              placeholder="********"
              required
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-white placeholder:text-slate-300 outline-none transition focus:border-blue-300 focus:bg-white/10 focus:ring-2 focus:ring-blue-300/40"
            />
          </div>

          {error ? (
            <p className="rounded-lg border border-red-300/40 bg-red-500/15 px-3 py-2 text-sm text-red-100">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-white text-sm font-semibold text-slate-900 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? <PacmanLoader color="#0f172a" size={12} /> : "Se connecter"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-blue-100/85">
          Pas encore de compte ?{" "}
          <Link href="/register" className="font-semibold text-white underline">
            Creer un compte
          </Link>
        </p>
      </section>
    </main>
  );
}