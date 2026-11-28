import type { CSSProperties } from "react";
import type { MarketStall, RecipeIngredient } from "@/lib/api/types";

const STALL_LABEL: Record<MarketStall, string> = {
  fish: "fish stall",
  meat: "meat stall",
  produce: "produce stall",
  dry_goods: "dry goods",
};

// The recipe's ingredients, each with the market stall that sells it.
export function IngredientList({ ingredients }: { ingredients: RecipeIngredient[] }) {
  const compact = ingredients.length > 10;
  const row: CSSProperties = {
    display: "flex", alignItems: "baseline", gap: 10, padding: compact ? "2px 0" : "5px 0", borderBottom: "2px dashed var(--bd-sand)",
  };

  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {ingredients.map((ing) => (
        <li key={ing.id} style={row}>
          <span
            aria-hidden="true"
            style={{ width: 14, height: 14, borderRadius: "50%", background: ing.swatch ?? "var(--bd-sand)", border: "2px solid var(--bd-ink-soft)", flexShrink: 0, alignSelf: "center" }}
          />
          <span style={{ fontSize: compact ? 19 : 22, fontWeight: 700 }}>{ing.name}</span>
          <span style={{ marginLeft: "auto", fontSize: 15, color: "var(--bd-ink-soft)" }}>{STALL_LABEL[ing.stall]}</span>
        </li>
      ))}
    </ul>
  );
}
