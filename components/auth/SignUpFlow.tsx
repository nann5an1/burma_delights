"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "@/lib/api/client";
import { ConfirmCodeForm } from "./ConfirmCodeForm";
import { SignUpDetailsForm } from "./SignUpDetailsForm";
import { AFTER_SIGN_IN } from "./SignInPanel";
import { WhatHappensNext } from "./WhatHappensNext";

type Step = "details" | "code";

// Sign-up flow: account form, code confirmation, then sign-in.
export function SignUpFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("details");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmedButNotSignedIn, setConfirmedButNotSignedIn] = useState(false);

  async function afterConfirmed() {
    const res = await authApi.signIn(email, password);
    if (res.ok) {
      router.replace(AFTER_SIGN_IN);
      return;
    }
    setConfirmedButNotSignedIn(true);
  }

  return (
    <>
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
          <SignUpDetailsForm email={email} password={password} onEmail={setEmail} onPassword={setPassword} onCreated={() => setStep("code")} />
        ) : (
          <ConfirmCodeForm
            email={email}
            onConfirmed={afterConfirmed}
            onChangeEmail={() => setStep("details")}
          />
        )}
      </section>

      <WhatHappensNext current={step === "details" ? 1 : 2} />
    </>
  );
}
