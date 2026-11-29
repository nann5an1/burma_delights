import { redirect } from "next/navigation";

// Redirects / to the start game screen.
export default function Home() {
  redirect("/login");
}
