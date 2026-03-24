"use client";

import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  const handleDisconnect = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 text-white md:px-6">
        <Link href="/survey" className="text-sm font-bold tracking-wide text-blue-100">
          VoteNow
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-blue-100 transition hover:bg-white/10"
          >
            Accueil
          </Link>

          {!isPending && !session?.user ? (
            <>
              <Link
                href="/register"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-blue-100 transition hover:bg-white/10"
              >
                Register
              </Link>
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-blue-100 transition hover:bg-white/10"
              >
                Login
              </Link>
            </>
          ) : null}

          {!isPending && session?.user ? (
            <button
              type="button"
              onClick={handleDisconnect}
              className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 transition hover:bg-blue-100"
            >
              Disconnect
            </button>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
