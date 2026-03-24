"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { PacmanLoader } from "react-spinners";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const { error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    if (signUpError) {
      setError(signUpError.message || "Inscription impossible.");
      setLoading(false);
      return;
    }

    setName("");
    setEmail("");
    setPassword("");
    setSuccess("Compte cree avec succes.");
    setLoading(false);
    router.push("/");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-6 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(59,130,246,0.2),transparent_35%),radial-gradient(circle_at_90%_80%,rgba(99,102,241,0.2),transparent_35%)]" />

      <section className="relative z-10 w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-7 text-white shadow-2xl backdrop-blur-xl">
        <h1 className="text-3xl font-bold tracking-tight">Creer un compte</h1>
        <p className="mt-2 text-sm text-blue-100/90">
          Rejoins la plateforme en quelques secondes.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="name" className="text-sm font-medium text-blue-50">
              Name
            </label>
            <input
              id="name"
              type="text"
              placeholder="John Doe"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-white placeholder:text-slate-300 outline-none transition focus:border-blue-300 focus:bg-white/10 focus:ring-2 focus:ring-blue-300/40"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-blue-50">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="john@email.com"
              required
              value={email}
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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-white placeholder:text-slate-300 outline-none transition focus:border-blue-300 focus:bg-white/10 focus:ring-2 focus:ring-blue-300/40"
            />
          </div>

          {error ? (
            <p className="rounded-lg border border-red-300/40 bg-red-500/15 px-3 py-2 text-sm text-red-100">
              {error}
            </p>
          ) : null}

          {success ? (
            <p className="rounded-lg border border-emerald-300/40 bg-emerald-500/15 px-3 py-2 text-sm text-emerald-100">
              {success}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-white text-sm font-semibold text-slate-900 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? <PacmanLoader color="#0f172a" size={12} /> : "S'inscrire"}
          </button>
        </form>
      </section>
    </main>
  );
}
