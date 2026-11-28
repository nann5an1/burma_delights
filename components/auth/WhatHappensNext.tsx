const STEPS = ["Create your account", "Enter the 6-digit code we email you", "Open Grandma’s recipe book"];

// The pinned card listing the sign-up steps, highlighting the current one.
export function WhatHappensNext({ current }: { current: 1 | 2 }) {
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
