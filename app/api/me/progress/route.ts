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
          "uNLOCKAFTERDISHID",
          "fESTIVALFROM",
          "fESTIVALTO",
        )
        .all(),
      db.orm.public.PLAYERS
        .where({ uSERSUB: userSub })
        .select("pLAYERSID")
        .all(),
    ]);

    const playerIds = players.map((player) => player.pLAYERSID);
    const medals =
      playerIds.length === 0
        ? []
        : await db.orm.public.MEDALS
            .where((medal) => medal.pLAYERID.in(playerIds))
            .select("mEDALSID", "dISHID", "tIERRANK")
            .all();

    const dishById = new Map(dishes.map((dish) => [dish.dISHESID, dish]));
    const medalByDish = new Map<bigint, string>();
    for (const medal of medals) {
      if (medal.dISHID !== null && medal.tIERRANK !== null) {
        medalByDish.set(medal.dISHID, String(medal.tIERRANK));
      }
    }

    const dishId = (id: bigint) =>
      dishById.get(id)?.nAME ?? id.toString();
    const dishProgress = dishes
      .sort((a, b) => {
        return a.dISHESID < b.dISHESID
          ? -1
          : a.dISHESID > b.dISHESID
            ? 1
            : 0;
      })
      .map((dish) => {
        const medal = medalByDish.get(dish.dISHESID) ?? null;
        const startsAt = dish.fESTIVALFROM?.getTime();
        const endsAt = dish.fESTIVALTO?.getTime();
        const hasFestivalWindow = startsAt !== undefined || endsAt !== undefined;
        const festivalClosed =
          hasFestivalWindow &&
          ((startsAt !== undefined && now.getTime() < startsAt) ||
            (endsAt !== undefined && now.getTime() > endsAt));
        const isUnlocked =
          dish.uNLOCKAFTERDISHID === null ||
          medalByDish.has(dish.uNLOCKAFTERDISHID);
        const status = festivalClosed
          ? "festival-closed"
          : isUnlocked
            ? "open"
            : "locked";
        const progress = {
          id: dish.nAME ?? dish.dISHESID.toString(),
          status,
          medal,
        };

        if (status === "locked" && dish.uNLOCKAFTERDISHID !== null) {
          return {
            ...progress,
            lockedBy: dishId(dish.uNLOCKAFTERDISHID),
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