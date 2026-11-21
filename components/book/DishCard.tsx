import Link from "next/link";
import { DishPicture, dishArt } from "@/components/dishes/dishArt";
import type { MedalTierName, ProgressDish } from "@/lib/api/types";

export type CardSlot = { left: number; top: number; rotate: number };

const MEDAL_COLOURS: Record<MedalTierName, string> = { gold: "#F2C14E", silver: "#C9CED6", bronze: "#C07A45" };

/**
 * One dish card in the recipe book. What it looks like depends on the API's `status`:
 * - open             -> a link to the dish's recipe page, outlined in chilli red
 * - locked           -> faded, with a padlock and the dish whose medal unlocks it
 * - festival-closed  -> the lacquer + gold card, with the festival it opens for
 * Festival dishes that are open use the lacquer card too, and are links.
 */
export function DishCard({ dish, slot, nameOf }: { dish: ProgressDish; slot: CardSlot; nameOf: (slug: string) => string }) {
  const festival = dish.festivalName !== null;
  const art = dishArt(dish.id);
  const status = statusText(dish, nameOf);
  const position = { left: slot.left, top: slot.top, transform: `rotate(${slot.rotate}deg)` };
  const className = festival ? "dish-card festival" : "dish-card";

  const body = (
    <>
      <span
        className="bg"
        aria-hidden="true"
        style={dish.status === "open" && !festival ? { boxShadow: "0 0 0 3px var(--bd-chilli), 4px 6px 0 rgba(90,58,34,0.25)" } : undefined}
      />
      {dish.medal && <MedalBadge tier={dish.medal} />}
      {festival && (
        <span style={{ fontSize: 14, letterSpacing: "0.1em", color: "#E8C77A" }}>festival dish · {dish.festivalName}</span>
      )}
      <div style={{ opacity: dish.status === "locked" ? 0.55 : 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <DishPicture slug={dish.id} festival={festival} />
        <span className="dish-name" style={{ color: festival ? "#F2C14E" : dish.status === "open" ? "var(--bd-chilli)" : undefined }}>
          {dish.name}
        </span>
        {art.my && (
          <span className="my" lang="my" style={{ fontSize: 18, color: festival ? "#E8C77A" : undefined }}>{art.my}</span>
        )}
      </div>
      <span
        className="dish-status"
        style={
          festival ? { color: "#E8C77A" }
          : dish.status === "open" ? { color: "#4F6A2A", fontWeight: 700 }
          : undefined
        }
      >
        {dish.status === "locked" && <Padlock />} {status}
      </span>
    </>
  );

  if (dish.status === "open") {
    return (
      // The dish's recipe-book page: its ingredient list (GET /api/dish-recipe).
      <Link href={`/recipe/ingredient-list?dish=${encodeURIComponent(dish.id)}`} prefetch={false} className={className} style={position} aria-label={`${dish.name}, ${status}`}>
        {body}
      </Link>
    );
  }
  return (
    <div role="group" className={className} style={position} aria-label={`${dish.name}, ${status}`}>
      {body}
    </div>
  );
}

function statusText(dish: ProgressDish, nameOf: (slug: string) => string): string {
  switch (dish.status) {
    case "open":
      if (dish.medal) return `${dish.medal} medal · cook again →`;
      return dish.festivalName ? `open for ${dish.festivalName} · cook now →` : "ready to cook →";
    case "locked":
      return dish.lockedBy ? `earn a medal on ${nameOf(dish.lockedBy).toLowerCase()}` : "locked for now";
    case "festival-closed":
      return `opens during ${dish.festivalName ?? "its festival"}`;
  }
}

function Padlock() {
  return (
    <svg aria-hidden="true" width="16" height="18" viewBox="0 0 16 18" style={{ verticalAlign: -2 }}>
      <path d="M4 8 v-3 a4 4 0 0 1 8 0 v3" fill="none" stroke="#7A4E2D" strokeWidth="2" />
      <rect x="2" y="8" width="12" height="9" rx="2" fill="#7A4E2D" />
    </svg>
  );
}

/** A small medal pinned to the card's corner. The status line also names the tier, for screen readers. */
function MedalBadge({ tier }: { tier: MedalTierName }) {
  return (
    <svg aria-hidden="true" width="40" height="52" viewBox="0 0 40 52" style={{ position: "absolute", right: -10, top: -14 }}>
      <path d="M10 0 h8 l4 18 h-8 Z M22 0 h8 l-4 18 h-8 Z" fill="#C8462B" />
      <circle cx="20" cy="32" r="16" fill={MEDAL_COLOURS[tier]} stroke="#5A3A22" strokeWidth="2.5" />
      <path d="M20 23 l2.6 5.4 l5.9 .8 l-4.3 4.1 l1 5.8 l-5.2 -2.8 l-5.2 2.8 l1 -5.8 l-4.3 -4.1 l5.9 -.8 Z" fill="#FFF8EC" opacity="0.85" />
    </svg>
  );
}
