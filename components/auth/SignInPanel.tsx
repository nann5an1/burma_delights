"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authApi } from "@/lib/api/client";
import { ConfirmCodeForm } from "./ConfirmCodeForm";

/** Where a signed-in player goes next (design 0b: the recipe book cover). */
export const AFTER_SIGN_IN = "/cover";

/**
 * The sign-in form on the Start game card.
 * If the account isn't confirmed yet, the card switches to the code step in place,
 * so the password stays in memory and the player is signed in straight after confirming.
 */
export function SignInPanel() {
  const router = useRouter();
  const [step, setStep] = useState<"signin" | "code">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn(): Promise<boolean> {
    const res = await authApi.signIn(email, password);
    if (res.ok) {
      router.replace(AFTER_SIGN_IN);
      return true;
    }
    if (res.error.code === "not_confirmed") {
      setStep("code");
      return false;
    }
    setError(res.error.message);
    return false;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setPending(true);
    setError(null);
    const done = await signIn();
    // On success keep the button disabled while the next screen loads.
    if (!done) setPending(false);
  }

  if (step === "code") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: 26 }}>Confirm your email first</h2>
        <ConfirmCodeForm
          compact
          email={email}
          onChangeEmail={() => {
            setStep("signin");
            setError(null);
          }}
          onConfirmed={async () => {
            const done = await signIn();
            if (!done) {
              setStep("signin");
              setError((prev) => prev ?? "Your email is confirmed. Please sign in.");
            }
          }}
        />
      </div>
    );
  }

  return (
    <form aria-label="Sign in" onSubmit={submit} noValidate style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label style={{ display: "flex", flexDirection: "column", fontSize: 17, color: "var(--bd-ink-soft)" }}>
        Email
        <input
          className="line"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "signin-error" : undefined}
        />
      </label>
      <label style={{ display: "flex", flexDirection: "column", fontSize: 17, color: "var(--bd-ink-soft)" }}>
        Password
        <input
          className="line"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "signin-error" : undefined}
        />
      </label>

      <div aria-live="polite">
        {error && <p id="signin-error" role="alert" className="form-error">{error}</p>}
      </div>

      <button type="submit" className="tag" disabled={pending} style={{ marginTop: 8, alignSelf: "flex-start" }}>
        {pending ? "Opening the kitchen…" : "Start cooking"}
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, marginTop: 6 }}>
        <Link href="/signup">New here? Make an account</Link>
        {/* "How to play" (design 0a) isn't built yet. */}
      </div>
    </form>
  );
}
