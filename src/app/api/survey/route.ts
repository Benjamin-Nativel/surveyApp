import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { NextResponse } from "next/server";

type VoteOptionId = "pour" | "contre" | "neutre";

const COLLECTION_NAME = "votes";
const VALID_OPTIONS: VoteOptionId[] = ["pour", "contre", "neutre"];

function emptyResults() {
  return { pour: 0, contre: 0, neutre: 0 };
}

async function getSessionUserId(request: Request): Promise<string | null> {
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  return session?.user?.id ?? null;
}

export async function GET(request: Request) {
  try {
    const userId = await getSessionUserId(request);
    const db = await getDb();
    const raw = await db
      .collection(COLLECTION_NAME)
      .aggregate<{ _id: VoteOptionId; count: number }>([
        { $group: { _id: "$option", count: { $sum: 1 } } },
      ])
      .toArray();

    const results = raw.reduce(
      (acc, item) => {
        if (VALID_OPTIONS.includes(item._id)) {
          acc[item._id] = item.count;
        }
        return acc;
      },
      emptyResults()
    );

    const existingVote = userId
      ? await db.collection(COLLECTION_NAME).findOne<{ option: VoteOptionId }>({
          userId,
        })
      : null;

    return NextResponse.json({
      results,
      hasVoted: Boolean(existingVote),
      votedOption: existingVote?.option ?? null,
    });
  } catch {
    return NextResponse.json(
      { message: "Impossible de charger les resultats." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getSessionUserId(request);
    if (!userId) {
      return NextResponse.json({ message: "Utilisateur non connecte." }, { status: 401 });
    }

    const body = (await request.json()) as { option?: VoteOptionId };
    const option = body.option;

    if (!option || !VALID_OPTIONS.includes(option)) {
      return NextResponse.json({ message: "Option de vote invalide." }, { status: 400 });
    }

    const db = await getDb();
    const existingVote = await db
      .collection(COLLECTION_NAME)
      .findOne<{ option: VoteOptionId }>({ userId });

    if (existingVote) {
      return NextResponse.json(
        { message: "Tu as deja vote.", hasVoted: true, votedOption: existingVote.option },
        { status: 409 }
      );
    }

    await db.collection(COLLECTION_NAME).insertOne({
      userId,
      option,
      createdAt: new Date(),
    });

    const raw = await db
      .collection(COLLECTION_NAME)
      .aggregate<{ _id: VoteOptionId; count: number }>([
        { $group: { _id: "$option", count: { $sum: 1 } } },
      ])
      .toArray();

    const results = raw.reduce(
      (acc, item) => {
        if (VALID_OPTIONS.includes(item._id)) {
          acc[item._id] = item.count;
        }
        return acc;
      },
      emptyResults()
    );

    return NextResponse.json(
      { results, hasVoted: true, votedOption: option },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: "Impossible d'enregistrer le vote." },
      { status: 500 }
    );
  }
}
