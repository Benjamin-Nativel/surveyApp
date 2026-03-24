"use client";

import { useEffect, useMemo, useState } from "react";

type VoteOptionId = "pour" | "contre" | "neutre";

type VoteOption = {
  id: VoteOptionId;
  title: string;
  description: string;
};

const SURVEY_OPTIONS: VoteOption[] = [
  {
    id: "pour",
    title: "Pour",
    description: "Je soutiens la proposition.",
  },
  {
    id: "contre",
    title: "Contre",
    description: "Je suis oppose a la proposition.",
  },
  {
    id: "neutre",
    title: "Neutre",
    description: "Je reste neutre sur ce vote.",
  },
];

const INITIAL_COUNTS: VoteCounts = {
  pour: 0,
  contre: 0,
  neutre: 0,
};

type VoteCounts = Record<VoteOptionId, number>;

export default function SurveyPage() {
  const [selectedOption, setSelectedOption] = useState<VoteOptionId | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteCounts, setVoteCounts] = useState<VoteCounts>(INITIAL_COUNTS);
  const [loading, setLoading] = useState(false);
  const [loadingResults, setLoadingResults] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadResults = async (silent = false) => {
      try {
        if (!silent) {
          setLoadingResults(true);
        }
        const response = await fetch("/api/survey", {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error();
        }

        const data = (await response.json()) as {
          results: VoteCounts;
          hasVoted: boolean;
          votedOption: VoteOptionId | null;
        };
        setVoteCounts(data.results);
        setHasVoted(data.hasVoted);
        setSelectedOption(data.votedOption);
      } catch {
        if (!silent) {
          setError("Impossible de charger les resultats.");
        }
      } finally {
        if (!silent) {
          setLoadingResults(false);
        }
      }
    };

    loadResults();
    const interval = window.setInterval(() => {
      loadResults(true);
    }, 2000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const totalVotes = useMemo(
    () => voteCounts.pour + voteCounts.contre + voteCounts.neutre,
    [voteCounts]
  );

  const handleVote = async () => {
    setError(null);

    if (hasVoted) {
      setError("Tu as deja vote. Un seul vote est autorise.");
      return;
    }

    if (!selectedOption) {
      setError("Selectionne une option avant de valider.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/survey", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ option: selectedOption }),
      });

      const data = (await response.json()) as {
        message?: string;
        results?: VoteCounts;
        hasVoted?: boolean;
        votedOption?: VoteOptionId | null;
      };
      if (!response.ok || !data.results) {
        throw new Error(data.message || "Vote impossible.");
      }

      setVoteCounts(data.results);
      setHasVoted(Boolean(data.hasVoted));
      setSelectedOption(data.votedOption ?? selectedOption);
    } catch (voteError) {
      const message =
        voteError instanceof Error ? voteError.message : "Vote impossible.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-6 py-10 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.18),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(129,140,248,0.2),transparent_35%)]" />

      <section className="relative z-10 w-full max-w-3xl rounded-3xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-xl md:p-10">
        <p className="inline-flex rounded-full border border-blue-200/30 bg-blue-500/20 px-3 py-1 text-xs font-medium uppercase tracking-wider text-blue-100">
          Sondage en ligne
        </p>

        <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
          Faut-il adopter la nouvelle proposition ?
        </h1>
        <p className="mt-2 text-sm text-blue-100/90">
          Une seule reponse possible parmi les 3 options.
        </p>

        <div className="mt-7 space-y-3">
          {SURVEY_OPTIONS.map((option) => {
            const isChecked = selectedOption === option.id;

            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  isChecked
                    ? "border-blue-300/80 bg-blue-500/15"
                    : "border-white/20 bg-white/5 hover:bg-white/10"
                } ${hasVoted ? "cursor-not-allowed opacity-80" : ""}`}
              >
                <input
                  type="radio"
                  name="survey-choice"
                  checked={isChecked}
                  disabled={hasVoted}
                  onChange={() => setSelectedOption(option.id)}
                  className="mt-1 h-4 w-4 accent-blue-400"
                />
                <span>
                  <span className="block text-base font-semibold">{option.title}</span>
                  <span className="mt-1 block text-sm text-blue-100/85">
                    {option.description}
                  </span>
                </span>
              </label>
            );
          })}
        </div>

        {error ? (
          <p className="mt-4 rounded-lg border border-red-300/40 bg-red-500/15 px-3 py-2 text-sm text-red-100">
            {error}
          </p>
        ) : null}

        {hasVoted ? (
          <p className="mt-4 rounded-lg border border-emerald-300/40 bg-emerald-500/15 px-3 py-2 text-sm text-emerald-100">
            Vote enregistre. Merci pour ta participation.
          </p>
        ) : null}

        <button
          onClick={handleVote}
          disabled={hasVoted || loading}
          className="mt-6 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {hasVoted ? "Vote deja envoye" : loading ? "Envoi..." : "Valider mon vote"}
        </button>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {SURVEY_OPTIONS.map((option) => {
            const count = voteCounts[option.id];
            const percent = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;

            return (
              <article
                key={option.id}
                className="rounded-xl border border-white/20 bg-white/5 p-4"
              >
                <p className="text-xs uppercase tracking-wide text-blue-200">
                  {option.title}
                </p>
                <p className="mt-1 text-2xl font-bold">{count}</p>
                <p className="text-sm text-blue-100/85">
                  {loadingResults ? "..." : `${percent}% des votes`}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
