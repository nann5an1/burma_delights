import { DISHES } from "./dishes";
import { INGREDIENTS } from "./ingredients";
import { DISH_STEPS } from "./steps";
import type { DishSeed } from "./types";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HEX = /^#[0-9A-Fa-f]{6}$/;

// Checks the seed data for bad slugs, unknown ingredients, unlock cycles and broken kitchen steps before anything is written.
export function validateSeedData(): void {
  const errors: string[] = [];
  const ingredientSlugs = new Set<string>();
  for (const i of INGREDIENTS) {
    if (!SLUG.test(i.slug)) errors.push(`ingredient "${i.slug}": bad slug`);
    if (!HEX.test(i.swatch)) errors.push(`ingredient "${i.slug}": bad swatch ${i.swatch}`);
    if (ingredientSlugs.has(i.slug)) errors.push(`ingredient "${i.slug}": duplicate`);
    ingredientSlugs.add(i.slug);
  }

  const dishSlugs = new Set(DISHES.map((d) => d.slug));
  if (dishSlugs.size !== DISHES.length) errors.push("duplicate dish slug");
  const sortOrders = new Set(DISHES.map((d) => d.sortOrder));
  if (sortOrders.size !== DISHES.length) errors.push("duplicate dish sortOrder");

  for (const d of DISHES) {
    if (!SLUG.test(d.slug)) errors.push(`dish "${d.slug}": bad slug`);
    if (d.required.length === 0) errors.push(`dish "${d.slug}": no required ingredients`);
    const market = [...d.required, ...(d.lookalikes ?? []).map((l) => l.slug)];
    if (new Set(market).size !== market.length) errors.push(`dish "${d.slug}": ingredient listed twice`);
    for (const s of market) if (!ingredientSlugs.has(s)) errors.push(`dish "${d.slug}": unknown ingredient "${s}"`);
    for (const l of d.lookalikes ?? []) if (!l.hint.trim()) errors.push(`dish "${d.slug}": look-alike "${l.slug}" needs a hint`);
    for (const [slug, qty] of Object.entries(d.qty ?? {})) {
      if (!d.required.includes(slug)) errors.push(`dish "${d.slug}": qty for "${slug}", which is not a required ingredient`);
      if (!(qty > 0 && qty < 100 && Number.isInteger(qty * 1000))) errors.push(`dish "${d.slug}": qty for "${slug}" must be > 0, < 100, at most 3 decimals`);
    }
    const garnishes = d.garnishes ?? [];
    if (garnishes.length === 0) errors.push(`dish "${d.slug}": no garnishes (the serve step needs at least one)`);
    if (new Set(garnishes).size !== garnishes.length) errors.push(`dish "${d.slug}": garnish listed twice`);
    if (d.unlockAfter !== undefined && !dishSlugs.has(d.unlockAfter)) errors.push(`dish "${d.slug}": unknown unlockAfter "${d.unlockAfter}"`);
    if (d.unlockAfter === d.slug) errors.push(`dish "${d.slug}": unlocks after itself`);
    if (d.festival && d.festival.from > d.festival.to) errors.push(`dish "${d.slug}": festival ends before it starts`);
  }

  const bySlug = new Map(DISHES.map((d) => [d.slug, d]));
  for (const d of DISHES) {
    const seen = new Set<string>();
    for (let cur: DishSeed | undefined = d; cur?.unlockAfter; cur = bySlug.get(cur.unlockAfter)) {
      if (seen.has(cur.slug)) { errors.push(`dish "${d.slug}": unlock chain has a cycle`); break; }
      seen.add(cur.slug);
    }
  }
  if (!DISHES.some((d) => !d.unlockAfter && !d.festival)) errors.push("no starter dish is open by default");

  for (const e of stepErrors()) errors.push(e);

  if (errors.length) throw new Error(`Seed data is invalid:\n- ${errors.join("\n- ")}`);
}

function stepErrors(): string[] {
  const errors: string[] = [];
  const bySlug = new Map(DISHES.map((d) => [d.slug, d]));
  for (const [slug, steps] of Object.entries(DISH_STEPS)) {
    const dish = bySlug.get(slug);
    if (!dish) { errors.push(`steps for unknown dish "${slug}"`); continue; }
    for (const [index, s] of steps.entries()) {
      const at = `dish "${slug}" step ${index + 1}`;
      if (!s.title.trim()) errors.push(`${at}: needs a title`);
      if (s.ingredients.length === 0) errors.push(`${at}: no ingredients`);
      if (new Set(s.ingredients).size !== s.ingredients.length) errors.push(`${at}: ingredient listed twice`);
      for (const i of s.ingredients) if (!dish.required.includes(i)) errors.push(`${at}: "${i}" is not a required ingredient`);
      if (s.durationSeconds !== undefined && !(Number.isInteger(s.durationSeconds) && s.durationSeconds > 0)) errors.push(`${at}: bad duration`);
      if (s.durationSeconds !== undefined && (s.tool === "board" || s.tool === "bowl")) errors.push(`${at}: only stove steps are timed`);
    }
  }
  return errors;
}
