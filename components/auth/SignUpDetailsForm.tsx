"use client";

import Link from "next/link";
import { useState, type CSSProperties, type FormEvent } from "react";
import { authApi } from "@/lib/api/client";

const MIN_PASSWORD = 8;

// Step 1 of sign-up: email and password, checked here, then sent to the sign-up API.
export function SignUpDetailsForm({ email, password, onEmail, onPassword, onCreated }: {
  email: string; password: string; onEmail: (v: string) => void; onPassword: (v: string) => void; onCreated: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);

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
    if (res.ok) onCreated();
    else setError(res.error);
  }

  return (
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
        onChange={(e) => onEmail(e.target.value)}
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
        onChange={(e) => onPassword(e.target.value)}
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
  );
}

const labelStyle: CSSProperties = { display: "block", fontSize: 20, color: "var(--bd-ink-soft)" };

const arrowTagStyle: CSSProperties = {
  display: "inline-flex", alignItems: "center", position: "relative", height: 54, padding: "0 34px 0 56px",
  border: 0, background: "var(--bd-chilli)", color: "var(--bd-rice)", font: "700 24px var(--font-kalam), cursive",
  clipPath: "polygon(14% 0,100% 0,100% 100%,14% 100%,0 50%)", cursor: "pointer",
};
const tagHoleStyle: CSSProperties = {
  position: "absolute", left: 16, top: 21, width: 12, height: 12, borderRadius: "50%", background: "var(--bd-cream)",
};
