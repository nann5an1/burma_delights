"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState, type CSSProperties } from "react";
import { DataResponse } from "@/components/data/DataResponse";
import { useDataResponse } from "@/components/data/useDataResponse";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { Stage } from "@/components/stage/Stage";
import { SIGNED_OUT_CODES, sessionApi } from "@/lib/api/client";
import type { BasketResponse, BasketState, MarketItem, MarketResponse } from "@/lib/api/types";
import { MARKET_STALLS, STALL_PAGE_SIZE } from "@/lib/game/stalls";

const STALL_LEFT = [52, 332, 612];

const STALL_TOP = 290;
const ROW_HEIGHT = 38;
const ROW_GAP = 4;
const LIST_HEIGHT = STALL_PAGE_SIZE * ROW_HEIGHT + (STALL_PAGE_SIZE - 1) * ROW_GAP;

const VENDOR = "Daw Hla, the vendor";
const VENDOR_HELLO = "Everything on your list is here somewhere, dear. Take your time.";
const VENDOR_WRONG = "Hmm, that's not quite what your dish needs, dear.";

// Market screen where the player shops for the dish's ingredients.
export default function MarketPage() {
  return (
    <Stage>
      <style>{MARKET_CSS}</style>
      <MarketBackdrop />
      <Suspense fallback={null}>
        <MarketForSession />
      </Suspense>
      <PaperOverlay vignette="radial-gradient(ellipse at 30% 20%, rgba(251,227,176,0.35), rgba(122,62,37,0.22) 100%)" />
    </Stage>
  );
}

function MarketForSession() {
  const sessionId = useSearchParams().get("session");
  const { state, retry } = useDataResponse<MarketResponse>(sessionId ? sessionApi.marketPath(sessionId) : null);

  if (!sessionId) {
    return (
      <div role="alert" style={{ ...MESSAGE_SPOT, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        <p className="form-error" style={{ fontSize: 21 }}>We couldn&apos;t find that cooking game. Please start again from the recipe book.</p>
        <BackToBook />
      </div>
    );
  }

  return (
    <DataResponse
      state={state}
      retry={retry}
      style={MESSAGE_SPOT}
      loading={<p style={{ margin: 0, fontSize: 21 }}>Daw Hla is setting out her stall…</p>}
      errorActions={() => <BackToBook />}
    >
      {(market) => <MarketScene key={market.sessionId} market={market} />}
    </DataResponse>
  );
}

const MESSAGE_SPOT: CSSProperties = { position: "absolute", left: 60, top: 230, width: 760, isolation: "isolate" };

function MarketScene({ market }: { market: MarketResponse }) {
  const router = useRouter();
  const [items, setItems] = useState<MarketItem[]>(market.items);
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const [wrongPicks, setWrongPicks] = useState(market.basket.wrongPicks);
  const [vendorLine, setVendorLine] = useState(VENDOR_HELLO);
  const [tapError, setTapError] = useState<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const required = new Set(market.shoppingList);

  function setInBasket(id: string, inBasket: boolean) {
    setItems((all) => all.map((i) => (i.id === id ? { ...i, inBasket } : i)));
  }
  function mark(setter: typeof setWrong, id: string, on: boolean) {
    setter((ids) => {
      const next = new Set(ids);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function tap(item: MarketItem) {
    if (pending.has(item.id) || wrong.has(item.id)) return;
    setTapError(null);

    const puttingBack = item.inBasket;
    const lookalike = !puttingBack && !required.has(item.id);
    if (lookalike) {
      mark(setWrong, item.id, true);
      setVendorLine(VENDOR_WRONG);
    } else {
      setInBasket(item.id, !puttingBack);
    }
    mark(setPending, item.id, true);

    queue.current = queue.current.then(async () => {
      const res = puttingBack
        ? await sessionApi.putBack(market.sessionId, item.id)
        : await sessionApi.pick(market.sessionId, item.id);
      mark(setPending, item.id, false);

      if (!res.ok) {
        if (lookalike) mark(setWrong, item.id, false);
        else setInBasket(item.id, puttingBack);
        if (SIGNED_OUT_CODES.has(res.error.code)) router.replace("/login");
        else setTapError(res.error.message);
        return;
      }
      confirm(res.data);
    });
  }

  function confirm(r: BasketResponse) {
    setInBasket(r.ingredientId, r.inBasket);
    setWrongPicks(r.wrongPicks);
    if (!r.accepted) {
      mark(setWrong, r.ingredientId, true);
      setVendorLine(r.hint ?? VENDOR_WRONG);
    } else {
      mark(setWrong, r.ingredientId, false);
    }
  }

  const byId = new Map(items.map((i) => [i.id, i]));
  const basketCount = market.shoppingList.filter((id) => byId.get(id)?.inBasket).length;
  const needed = market.shoppingList.length;
  const basket: BasketState = { basketCount, needed, complete: basketCount === needed, wrongPicks };
  const left = needed - basketCount;

  return (
    <>
      <nav aria-label="Where you are" style={{ position: "absolute", left: 36, top: 8, fontSize: 18, color: "var(--bd-ink-soft)" }}>
        <Link href={`/recipe/ingredient-list?dish=${encodeURIComponent(market.dish.id)}`} style={{ opacity: 0.75, color: "inherit" }}>
          recipe book
        </Link>
        <span style={{ opacity: 0.6 }}> →</span> market <span style={{ opacity: 0.6 }}>→ kitchen → serve → medal</span>
      </nav>

      <h1 className="sr-only-market">Market: shopping for {market.dish.name}</h1>

      {MARKET_STALLS.map((stall, index) => {
        const goods = items.filter((i) => stall.sells.includes(i.stall));
        if (goods.length === 0) return null;
        return (
          <Stall
            key={stall.key}
            label={stall.label}
            left={STALL_LEFT[index]}
            goods={goods}
            renderItem={(item) => <ItemButton item={item} wrong={wrong.has(item.id)} busy={pending.has(item.id)} onTap={tap} />}
          />
        );
      })}

      <div
        aria-live="polite"
        style={{ position: "absolute", left: 250, top: 630, width: 330, isolation: "isolate", padding: "14px 18px", boxSizing: "border-box", transform: "rotate(-1deg)", fontSize: 20, lineHeight: 1.3 }}
      >
        <span aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -1, background: "var(--bd-rice)", borderRadius: 6, filter: "url(#rough)", boxShadow: "3px 5px 0 rgba(90,58,34,0.2)" }} />
        <span style={{ fontSize: 16, fontWeight: 700, color: "var(--bd-chilli)" }}>{VENDOR}</span>
        <br />“{vendorLine}”
      </div>

      <ShoppingList
        dishName={market.dish.name}
        list={market.shoppingList.flatMap((id) => {
          const item = byId.get(id);
          return item ? [item] : [];
        })}
        basket={basket}
        left={left}
        tapError={tapError}
      />
    </>
  );
}

function Stall({ label, left, goods, renderItem }: {
  label: string; left: number; goods: MarketItem[]; renderItem: (item: MarketItem) => React.ReactNode;
}) {
  const pages = Math.ceil(goods.length / STALL_PAGE_SIZE);
  const [page, setPage] = useState(0);
  const shown = goods.slice(page * STALL_PAGE_SIZE, (page + 1) * STALL_PAGE_SIZE);

  return (
    <section aria-label={label} style={{ position: "absolute", left, top: STALL_TOP, width: 236 }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: ROW_GAP, height: LIST_HEIGHT }}>
        {shown.map((item) => (
          <li key={item.id}>{renderItem(item)}</li>
        ))}
      </ul>
      {pages > 1 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 6 }}>
          <button
            type="button"
            className="stall-page"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0}
            aria-label={`Previous items at the ${label.toLowerCase()}`}
          >
            ‹
          </button>
          <span aria-live="polite" style={{ fontSize: 17, color: "var(--bd-ink-soft)" }}>
            {page + 1} of {pages}
          </span>
          <button
            type="button"
            className="stall-page"
            onClick={() => setPage((p) => p + 1)}
            disabled={page === pages - 1}
            aria-label={`More items at the ${label.toLowerCase()}`}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}

function ItemButton({ item, wrong, busy, onTap }: { item: MarketItem; wrong: boolean; busy: boolean; onTap: (item: MarketItem) => void }) {
  const className = ["market-item", item.inBasket && "got", wrong && "wrong"].filter(Boolean).join(" ");
  return (
    <button
      type="button"
      className={className}
      aria-pressed={item.inBasket}
      aria-busy={busy || undefined}
      disabled={wrong}
      onClick={() => onTap(item)}
      title={item.inBasket ? "In your basket. Tap to put it back." : undefined}
    >
      {wrong ? (
        <span>
          <s>{item.name}</s> <span style={{ fontSize: 15, color: "var(--bd-chilli)" }}>not today</span>
        </span>
      ) : (
        <span>
          {item.inBasket && <span aria-hidden="true">✓&nbsp;</span>}
          {item.name}
        </span>
      )}
    </button>
  );
}

function ShoppingList({ dishName, list, basket, left, tapError }: {
  dishName: string; list: MarketItem[]; basket: BasketState; left: number; tapError: string | null;
}) {
  const lineHeight = list.length > 9 ? 30 : 35;

  return (
    <aside aria-label="Shopping list" style={{ position: "absolute", left: 920, top: 56, width: 300, padding: "28px 26px 24px", boxSizing: "border-box", transform: "rotate(2.2deg)", isolation: "isolate" }}>
      <span
        aria-hidden="true"
        style={{
          position: "absolute", inset: 0, zIndex: -1, background: "var(--bd-rice)", borderRadius: 3, filter: "url(#rough)",
          boxShadow: "4px 6px 0 rgba(90,58,34,0.22)",
          backgroundImage: `repeating-linear-gradient(transparent 0 ${lineHeight - 2}px, var(--bd-sand) ${lineHeight - 2}px ${lineHeight}px)`,
        }}
      />
      <h2 style={{ margin: 0, fontSize: 30, fontWeight: 700, lineHeight: 1 }}>Shopping list</h2>
      <div style={{ fontSize: 17, color: "var(--bd-ink-soft)", marginBottom: 6 }}>
        for {dishName.toLowerCase()} · {basket.basketCount} of {basket.needed}
      </div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, fontSize: list.length > 9 ? 20 : 22, lineHeight: `${lineHeight}px` }}>
        {list.map((item) => (
          <li key={item.id}>
            {item.inBasket ? (
              <>
                <s>{item.name.toLowerCase()}</s> <span aria-label="in your basket">✓</span>
              </>
            ) : (
              item.name.toLowerCase()
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={basket.complete ? "tag" : "tag tag-off"}
        disabled
        aria-describedby="kitchen-note"
        style={{ marginTop: 14 }}
      >
        {basket.complete ? "To the kitchen" : `To the kitchen (${left} left)`}
      </button>
      <p id="kitchen-note" style={{ margin: "6px 0 0", fontSize: 15, color: "var(--bd-ink-soft)" }}>
        {basket.complete ? "All bought! The kitchen opens soon." : "Fill the basket to cook."}
      </p>
      {tapError && (
        <p role="alert" className="form-error" style={{ marginTop: 8, fontSize: 17 }}>
          {tapError}
        </p>
      )}
    </aside>
  );
}

function BackToBook() {
  return (
    <Link href="/recipe/choice" style={{ fontSize: 19, minHeight: 44, display: "flex", alignItems: "center" }}>
      ← back to the recipe book
    </Link>
  );
}

const MARKET_CSS = `
.market-item {
  display: flex; align-items: center; width: 100%; height: 38px; padding: 0 12px; box-sizing: border-box;
  font: 400 19px var(--font-kalam), cursive; line-height: 1; color: var(--bd-outline);
  white-space: nowrap; background: none; border: 0; cursor: pointer; position: relative; isolation: isolate; text-align: left;
}
.market-item > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.market-item.wrong { white-space: normal; line-height: 0.95; }
.market-item.wrong > span { overflow: visible; }
.market-item::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--bd-rice); border-radius: 3px;
  filter: url(#rough); box-shadow: 2px 3px 0 rgba(90,58,34,0.25);
}
.market-item:hover:not(:disabled):not(.got)::before { background: #fbf1de; }
.market-item.got::before { background: #b9c98a; }
.market-item.wrong::before { background: var(--bd-sun); }
.market-item:disabled { cursor: default; }
.market-item[aria-busy="true"] { cursor: progress; }
.market-item:focus-visible { outline: 3px dashed var(--bd-outline); outline-offset: 3px; }
.stall-page {
  min-width: 44px; min-height: 36px; padding: 0 10px; border: 0; background: none; cursor: pointer;
  font: 700 22px var(--font-kalam), cursive; color: var(--bd-rice); position: relative; isolation: isolate;
}
.stall-page::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--bd-ink-soft); border-radius: 3px;
  filter: url(#rough); box-shadow: 2px 2px 0 rgba(90,58,34,0.3);
}
.stall-page:disabled { cursor: default; opacity: 0.35; }
.stall-page:focus-visible { outline: 3px dashed var(--bd-outline); outline-offset: 3px; }
.tag.tag-off { color: var(--bd-outline); }
.tag.tag-off::before { background: #d9b48f; box-shadow: 2px 3px 0 rgba(90,58,34,0.25); }
.tag:disabled { cursor: not-allowed; opacity: 1; }
.sr-only-market { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;

function MarketBackdrop() {
  return (
    <svg aria-hidden="true" width="1280" height="800" viewBox="0 0 1280 800" style={{ position: "absolute", left: 0, top: 0, background: "var(--bd-cream)" }}>
      <g filter="url(#rough)">
        <rect x="-20" y="-20" width="1320" height="240" fill="#FBE3B0" />
        <circle cx="120" cy="70" r="34" fill="#F2C14E" />
        <path d="M-20 220 q120 -40 260 -10 q140 30 300 -14 q160 -40 340 6 q160 36 440 -10 V260 H-20 Z" fill="#EAD9BC" />
        <g fill="#7A4E2D">
          <rect x="52" y="190" width="10" height="230" /><rect x="278" y="190" width="10" height="230" />
          <rect x="332" y="190" width="10" height="230" /><rect x="558" y="190" width="10" height="230" />
          <rect x="612" y="190" width="10" height="230" /><rect x="838" y="190" width="10" height="230" />
        </g>
        <path d="M36 120 H304 V180 q-22 26 -44 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -44 0 Z" fill="#C8462B" stroke="#5A3A22" strokeWidth="3" />
        <path d="M81 120 V180 M171 120 V180 M261 120 V180" stroke="#FFF8EC" strokeWidth="22" />
        <path d="M316 120 H584 V180 q-22 26 -44 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -44 0 Z" fill="#6E8B3D" stroke="#5A3A22" strokeWidth="3" />
        <path d="M361 120 V180 M451 120 V180 M541 120 V180" stroke="#FFF8EC" strokeWidth="22" />
        <path d="M596 120 H864 V180 q-22 26 -44 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -45 0 q-22 26 -44 0 Z" fill="#E8A33D" stroke="#5A3A22" strokeWidth="3" />
        <path d="M641 120 V180 M731 120 V180 M821 120 V180" stroke="#FFF8EC" strokeWidth="22" />
        <rect x="-20" y="560" width="1320" height="260" fill="#D9C7AE" />
        <g fill="#8A5A35" stroke="#5A3A22" strokeWidth="3">
          <rect x="40" y="400" width="260" height="180" /><rect x="320" y="400" width="260" height="180" /><rect x="600" y="400" width="260" height="180" />
        </g>
        <g fill="#6B4226">
          <rect x="34" y="392" width="272" height="16" /><rect x="314" y="392" width="272" height="16" /><rect x="594" y="392" width="272" height="16" />
        </g>
        <g fill="#D9C7AE" stroke="#5A3A22" strokeWidth="3">
          <path d="M70 372 q40 -30 90 -6 l24 -14 v40 l-24 -14 q-50 24 -90 -6 Z" />
          <path d="M110 390 q36 -26 80 -4 l20 -12 v34 l-20 -12 q-44 22 -80 -6 Z" />
        </g>
        <circle cx="90" cy="368" r="3" fill="#5A3A22" />
        <path d="M232 392 v-60 q0 -12 12 -12 h12 q12 0 12 12 v60 Z" fill="#7A3E25" stroke="#5A3A22" strokeWidth="3" />
        <rect x="238" y="308" width="24" height="14" fill="#E8A33D" />
        <g stroke="#A3B86C" strokeWidth="9" strokeLinecap="round"><path d="M352 392 l40 -110 M372 392 l30 -104 M392 392 l20 -96" /></g>
        <g stroke="#B9C98A" strokeWidth="6" strokeLinecap="round"><path d="M362 392 l36 -104" /></g>
        <rect x="440" y="336" width="58" height="56" rx="26" fill="#B9C98A" stroke="#4F6A2A" strokeWidth="3" />
        <path d="M520 392 q-6 -24 10 -30 q6 -16 22 -8 q18 -6 18 14 q8 14 -6 24 Z" fill="#D9B48F" stroke="#7A4E2D" strokeWidth="3" />
        <g fill="none" stroke="#FFF8EC" strokeWidth="5" strokeLinecap="round">
          <path d="M640 390 q10 -40 30 -20 q20 20 30 -16 q10 -30 34 -6" /><path d="M646 380 q14 -30 36 -8 q20 18 40 -10" />
        </g>
        <path d="M760 392 q-12 -60 26 -66 q38 6 26 66 Z" fill="#FFF8EC" stroke="#7A4E2D" strokeWidth="3" />
        <path d="M770 336 q16 -8 32 0" stroke="#7A4E2D" strokeWidth="3" fill="none" />
        <g fill="#B5543C" stroke="#5A3A22" strokeWidth="2">
          <ellipse cx="832" cy="380" rx="16" ry="12" /><ellipse cx="814" cy="386" rx="13" ry="10" />
        </g>
        <path d="M60 800 q-6 -120 70 -150 q30 -12 54 -12 q24 0 54 12 q76 30 70 150 Z" fill="#6E8B3D" stroke="#5A3A22" strokeWidth="3" />
        <circle cx="184" cy="590" r="42" fill="#C68B5E" stroke="#5A3A22" strokeWidth="3" />
        <path d="M140 584 q6 -46 44 -46 q38 0 44 46 q-14 -24 -44 -24 q-30 0 -44 24 Z" fill="#5A3A22" />
        <path d="M128 572 q56 -46 112 0 l-6 -16 q-50 -36 -100 0 Z" fill="#E8A33D" stroke="#5A3A22" strokeWidth="2" />
        <path d="M166 594 q6 -6 12 0 M190 594 q6 -6 12 0 M172 610 q12 10 24 0" stroke="#5A3A22" strokeWidth="3" fill="none" strokeLinecap="round" />
        <g transform="translate(1000 640)">
          <path d="M0 0 h200 l-20 120 h-160 Z" fill="#D9B48F" stroke="#7A4E2D" strokeWidth="3" />
          <path d="M10 30 h180 M16 60 h168 M22 90 h156" stroke="#7A4E2D" strokeWidth="2" />
          <path d="M20 0 q80 -90 160 0" fill="none" stroke="#7A4E2D" strokeWidth="6" />
          <path d="M40 0 q8 -30 30 -24 q14 -24 40 -8 q24 -12 34 14 q20 0 20 18 Z" fill="#A3B86C" stroke="#4F6A2A" strokeWidth="2" />
        </g>
      </g>
    </svg>
  );
}
