"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";

// Warns before leaving a screen with unsaved progress (browser back, guarded links or actions, reload); drops its extra history entry once the work is done.
export function useLeaveWarning(active: boolean) {
  const router = useRouter();
  const [prompt, setPrompt] = useState<{ href: string | null; action?: () => void } | null>(null);
  const armed = useRef(false);
  const leaving = useRef(false);

  useEffect(() => {
    if (!active) {
      if (armed.current && !leaving.current) {
        armed.current = false;
        window.history.back();
      }
      return;
    }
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
    const action = prompt?.action;
    leaving.current = true;
    setPrompt(null);
    if (action) action();
    else if (href) router.push(href);
    else window.history.back();
  }

  function guardLink(href: string) {
    return (e: MouseEvent<HTMLAnchorElement>) => {
      if (!active || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      setPrompt({ href });
    };
  }

  function guardAction(action: () => void) {
    if (!active) action();
    else setPrompt({ href: null, action });
  }

  return { prompt, stayOnPage, confirmLeave, guardLink, guardAction };
}

export type LeaveWarning = ReturnType<typeof useLeaveWarning>;
