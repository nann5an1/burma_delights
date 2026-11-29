"use client";

import { useEffect, useState, type FormEvent } from "react";
import { authApi } from "@/lib/api/client";

const RESEND_COOLDOWN_SECONDS = 30;

type Props = {
  email: string;
  onConfirmed: () => Promise<void> | void;
  onChangeEmail: () => void;
  compact?: boolean;
};

// Form for the 6-digit code Cognito emailed.
export function ConfirmCodeForm({ email, onConfirmed, onChangeEmail, compact = false }: Props) {
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function submitConfirmationCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (!/^\d{6}$/.test(code)) {
      setError("The code is 6 numbers. Please check your email.");
      return;
    }

    setPending(true);
    setError(null);
    setNote(null);
    const res = await authApi.confirmSignUp(email, code);
    if (!res.ok) {
      setPending(false);
      setError(res.error.message);
      return;
    }
    await onConfirmed();
    setPending(false);
  }

  async function resendConfirmationCode() {
    if (cooldown > 0 || pending) return;
    setError(null);
    setNote(null);
    setCooldown(RESEND_COOLDOWN_SECONDS);
    const res = await authApi.resendConfirmationCode(email);
    if (res.ok) setNote("We sent a new code. It can take a minute to arrive.");
    else setError(res.error.message);
  }

  const labelSize = compact ? 17 : 20;

  return (
    <form onSubmit={submitConfirmationCode} noValidate style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <p style={{ margin: 0, fontSize: labelSize, lineHeight: 1.3 }}>
        We emailed a 6-digit code to <strong style={{ overflowWrap: "anywhere" }}>{email}</strong>.{" "}
        <button type="button" className="link-button" onClick={onChangeEmail}>
          Change email
        </button>
      </p>

      <label style={{ display: "flex", flexDirection: "column", fontSize: labelSize, color: "var(--bd-ink-soft)" }}>
        Code
        <input
          className="line"
          name="code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          autoFocus
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
          style={{ letterSpacing: "0.3em" }}
        />
      </label>

      <div aria-live="polite" style={{ minHeight: 24 }}>
        {error && <p id="code-error" role="alert" className="form-error">{error}</p>}
        {note && <p className="form-note">{note}</p>}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
        <button type="submit" className="tag" disabled={pending}>
          {pending ? "Checking…" : "Confirm"}
        </button>
        <button type="button" className="link-button" onClick={resendConfirmationCode} disabled={cooldown > 0} style={{ fontSize: 18 }}>
          {cooldown > 0 ? `Send a new code (${cooldown}s)` : "Send a new code"}
        </button>
      </div>
    </form>
  );
}
