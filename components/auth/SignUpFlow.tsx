"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type FormEvent } from "react";
import { authApi } from "@/lib/api/client";
import { ConfirmCodeForm } from "./ConfirmCodeForm";
import { AFTER_SIGN_IN } from "./SignInPanel";

type Step = "details" | "code";

// Mirrors the BFF's newPasswordSchema. Cognito's own policy is still the real check.
const MIN_PASSWORD = 8;

/**
 * Design 0a "Create an account": the form on the lined notebook page plus the pinned
 * "What happens next" card, whose highlighted step follows the player through the flow.
 * Step 1 -> POST /api/auth/signup, step 2 -> POST /api/auth/confirm, then sign-in -> step 3 (cover).
 */
export function SignUpFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("details");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [confirmedButNotSignedIn, setConfirmedButNotSignedIn] = useState(false);

  async function createAccount(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (!email.trim()) {
      setError({ code: "invalid_input", message: "Please enter your email." });
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setError({ code: "weak_password", message: `Your password needs at least ${MIN_PASSWORD} characters.` });
      return;
    }

    setPending(true);
    setError(null);
    const res = await authApi.signUp(email, password);
    setPending(false);
    if (res.ok) setStep("code");
    else setError(res.error);
  }

  async function afterConfirmed() {
    const res = await authApi.signIn(email, password);
    if (res.ok) {
      router.replace(AFTER_SIGN_IN);
      return;
    }
    // Confirmed, but sign-in failed (busy service, etc.): send them to the sign-in screen.
    setConfirmedButNotSignedIn(true);
  }

  return (
    <>
      {/* The form, written on the notebook page drawn by <SignUpScene>. */}
      <section
        aria-labelledby="signup-title"
        style={{
          position: "absolute", left: 372, top: 62, width: 450, boxSizing: "border-box",
          padding: "56px 46px 0", transform: "rotate(-1.2deg)",
        }}
      >
        <h1 id="signup-title" style={{ margin: 0, fontSize: 38, lineHeight: 1.1 }}>
          {step === "details" ? "Create an account" : "Check your email"}
        </h1>
        <p className="my" style={{ margin: "4px 0 22px", fontSize: 20, color: "var(--bd-ink-soft)" }}>
          {step === "details" ? "အကောင့်ဖွင့်ပါ" : "အီးမေးလ်ကို စစ်ပါ"}
        </p>

        {confirmedButNotSignedIn ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16, fontSize: 20 }}>
            <p className="form-note" style={{ fontSize: 20 }}>Your email is confirmed.</p>
            <Link href="/login" className="tag" style={{ alignSelf: "flex-start" }}>
              Sign in to start cooking
            </Link>
          </div>
        ) : step === "details" ? (
          <form onSubmit={createAccount} noValidate>
            <label htmlFor="em" style={labelStyle}>Email</label>
            <input
              id="em"
              className="line"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-invalid={error && error.code !== "weak_password" ? true : undefined}
              aria-describedby={error ? "signup-error" : undefined}
            />
            <label htmlFor="pw" style={{ ...labelStyle, marginTop: 18 }}>Password</label>
            <input
              id="pw"
              className="line"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder={`At least ${MIN_PASSWORD} characters`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={MIN_PASSWORD}
              aria-invalid={error?.code === "weak_password" ? true : undefined}
              aria-describedby={error ? "signup-error" : undefined}
            />

            <div aria-live="polite" style={{ minHeight: 28, marginTop: 10 }}>
              {error && (
                <p id="signup-error" role="alert" className="form-error">
                  {error.message}
                  {error.code === "email_taken" && <> <Link href="/login">Sign in instead</Link></>}
                </p>
              )}
            </div>

            <div style={{ marginTop: 12, display: "inline-block", filter: "drop-shadow(4px 5px 0 rgba(90,58,34,.3))" }}>
              <button type="submit" disabled={pending} style={arrowTagStyle}>
                <span aria-hidden="true" style={tagHoleStyle} />
                {pending ? "Creating…" : "Create account"}
              </button>
            </div>
            <p style={{ margin: "26px 0 0", fontSize: 19 }}>
              Already have an account? <Link href="/login">Sign in</Link>
            </p>
          </form>
        ) : (
          <ConfirmCodeForm
            email={email}
            onConfirmed={afterConfirmed}
            onChangeEmail={() => {
              setStep("details");
              setError(null);
            }}
          />
        )}
      </section>

      <WhatHappensNext current={step === "details" ? 1 : 2} />
    </>
  );
}

const labelStyle: CSSProperties = { display: "block", fontSize: 20, color: "var(--bd-ink-soft)" };

// The design's arrow-shaped luggage tag with a punched hole.
const arrowTagStyle: CSSProperties = {
  display: "inline-flex", alignItems: "center", position: "relative", height: 54, padding: "0 34px 0 56px",
  border: 0, background: "var(--bd-chilli)", color: "var(--bd-rice)", font: "700 24px var(--font-kalam), cursive",
  clipPath: "polygon(14% 0,100% 0,100% 100%,14% 100%,0 50%)", cursor: "pointer",
};
const tagHoleStyle: CSSProperties = {
  position: "absolute", left: 16, top: 21, width: 12, height: 12, borderRadius: "50%", background: "var(--bd-cream)",
};

const STEPS = ["Create your account", "Enter the 6-digit code we email you", "Open Grandma’s recipe book"];

/** The pinned card on the right. The current step is filled in chilli red. */
function WhatHappensNext({ current }: { current: 1 | 2 }) {
  return (
    <aside
      aria-label="What happens next"
      style={{
        position: "absolute", left: 880, top: 120, width: 250, transform: "rotate(2.4deg)",
        filter: "drop-shadow(5px 7px 0 rgba(90,58,34,.25))",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute", left: 112, top: -12, width: 22, height: 22, borderRadius: "50%", zIndex: 1,
          background: "radial-gradient(circle at 35% 35%,#E8765B,#C8462B 60%)",
        }}
      />
      <div style={{ background: "var(--bd-sun)", padding: "34px 22px 24px", clipPath: "polygon(1% 2%,98% 0,100% 97%,3% 100%)" }}>
        <h2 style={{ margin: "0 0 10px", fontSize: 25 }}>What happens next</h2>
        <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {STEPS.map((label, i) => {
            const n = i + 1;
            const active = n === current;
            return (
              <li
                key={label}
                aria-current={active ? "step" : undefined}
                style={{ display: "flex", alignItems: "center", gap: 12, margin: "12px 0", fontSize: 19, fontWeight: active ? 700 : 400 }}
              >
                <span
                  aria-hidden="true"
                  style={
                    active
                      ? { flex: "none", width: 30, height: 30, borderRadius: "50%", background: "var(--bd-chilli)", color: "var(--bd-rice)", textAlign: "center", lineHeight: "30px" }
                      : { flex: "none", width: 26, height: 26, borderRadius: "50%", border: "2px solid var(--bd-ink-soft)", textAlign: "center", lineHeight: "26px", opacity: n < current ? 0.6 : 1 }
                  }
                >
                  {n < current ? "✓" : n}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}
