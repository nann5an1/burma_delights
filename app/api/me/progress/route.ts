import { getVerifiedSub } from "@/lib/auth";
import { NO_STORE } from "@/lib/http";
import { db } from "@/src/prisma/db";

export async function GET() {
  const userSub = await getVerifiedSub();
  if (!userSub) {
    return Response.json(
      { error: { code: "NOT_SIGNED_IN", message: "Please sign in" } },
      { status: 401, headers: NO_STORE },
    );
  }

  try {
    const now = new Date();
    const [dishes, players] = await Promise.all([
      db.orm.public.DISHES
        .select(
          "dISHESID",
          "nAME",
          "sORTORDER",
          "uNLOCKTYPE",
          "uNLOCKAFTERID",
          "fESTIVALFROM",
          "fESTIVALTO",
        )
        .all(),
      db.orm.public.PLAYERS
        .where({ uSERSUB: userSub })
        .select("mEDALID")
        .all(),
    ]);

    const medalIds = players.flatMap((player) =>
      player.mEDALID === null ? [] : [player.mEDALID],
    );
    const medals =
      medalIds.length === 0
        ? []
        : await db.orm.public.MEDALS
            .where((medal) => medal.mEDALSID.in(medalIds))
            .select("mEDALSID", "dISHID", "tIERRANK")
            .all();

    const dishById = new Map(dishes.map((dish) => [dish.dISHESID, dish]));
    const medalByDish = new Map<string, string>();
    for (const medal of medals) {
      if (medal.dISHID !== null) {
        medalByDish.set(medal.dISHID, medal.tIERRANK.toLowerCase());
      }
    }

    const dishId = (id: string) => dishById.get(id)?.nAME ?? id;
    const dishProgress = dishes
      .sort((a, b) => {
        const orderA = Number(a.sORTORDER ?? 0);
        const orderB = Number(b.sORTORDER ?? 0);
        return orderA < orderB ? -1 : orderA > orderB ? 1 : 0;
      })
      .map((dish) => {
        const medal = medalByDish.get(dish.dISHESID) ?? null;
        const startsAt = dish.fESTIVALFROM?.getTime();
        const endsAt = dish.fESTIVALTO?.getTime();
        const isFestival =
          dish.uNLOCKTYPE.toLowerCase().includes("festival") ||
          startsAt !== undefined ||
          endsAt !== undefined;
        const hasFestivalWindow = startsAt !== undefined || endsAt !== undefined;
        const festivalClosed =
          isFestival &&
          hasFestivalWindow &&
          ((startsAt !== undefined && now.getTime() < startsAt) ||
            (endsAt !== undefined && now.getTime() > endsAt));
        const isUnlocked =
          dish.uNLOCKAFTERID === dish.dISHESID ||
          medalByDish.has(dish.uNLOCKAFTERID);
        const status = festivalClosed
          ? "festival-closed"
          : isUnlocked
            ? "open"
            : "locked";
        const progress = {
          id: dish.nAME ?? dish.dISHESID,
          status,
          medal,
        };

        if (status === "locked") {
          return {
            ...progress,
            lockedBy: dishId(dish.uNLOCKAFTERID),
          };
        }
        return progress;
      });

    return Response.json(
      {
        serverNow: now.toISOString(),
        totals: {
          medals: medals.length,
          open: dishProgress.filter((dish) => dish.status === "open").length,
          dishes: dishProgress.length,
        },
        dishes: dishProgress,
        activeRun: null,
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error("Failed to load player progress:", error);
    return Response.json(
      { error: { code: "SERVER_ERROR", message: "Unable to load progress" } },
      { status: 500, headers: NO_STORE },
    );
  }
}