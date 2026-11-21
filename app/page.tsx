import { redirect } from "next/navigation";

/**
 * "/" has no screen of its own: opening the app always starts at the Start game / sign-in screen.
 * `redirect()` sends a 307 (temporary) redirect, so it can change later, e.g. to send
 * signed-in players straight to their saved game.
 */
export default function Home() {
  redirect("/login");
}
