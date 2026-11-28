"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";

// Warns before leaving a screen with unsaved progress (browser back, guarded links, reload).
export function useLeaveWarning(active: boolean) {
  const router = useRouter();
  const [prompt, setPrompt] = useState<{ href: string | null } | null>(null);
  const armed = useRef(false);
  const leaving = useRef(false);

  useEffect(() => {
    if (!active) return;
    if (!armed.current) {
      window.history.pushState(null, "", window.location.href);
      armed.current = true;
    }
    const onPopState = () => {
      if (leaving.current) return;
      armed.current = false;
      setPrompt({ href: null });
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!leaving.current) e.preventDefault();
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [active]);

  function stayOnPage() {
    if (!armed.current) {
      window.history.pushState(null, "", window.location.href);
      armed.current = true;
    }
    setPrompt(null);
  }

  function confirmLeave() {
    const href = prompt?.href ?? null;
    leaving.current = true;
    setPrompt(null);
    if (href) router.push(href);
    else window.history.back();
  }

  function guardLink(href: string) {
    return (e: MouseEvent<HTMLAnchorElement>) => {
      if (!active || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      setPrompt({ href });
    };
  }

  return { prompt, stayOnPage, confirmLeave, guardLink };
}

export type LeaveWarning = ReturnType<typeof useLeaveWarning>;
