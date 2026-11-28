import Link from "next/link";

// Link back to the recipe book's dish list.
export function BackToBook({ label = "← back to the recipe book" }: { label?: string }) {
  return (
    <Link href="/recipe/choice" style={{ fontSize: 19, minHeight: 44, display: "flex", alignItems: "center" }}>
      {label}
    </Link>
  );
}
