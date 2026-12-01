"use client";

import { useEffect, useState } from "react";

const dismissalKey = "dibs:iphone-install-hint-dismissed";

export function DibsInstall() {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (window.isSecureContext && "serviceWorker" in navigator) {
      // Installation is an enhancement. Browsing works if registration is blocked.
      void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    }

    const ua = navigator.userAgent;
    const standalone = matchMedia("(display-mode: standalone)").matches
      || (navigator as Navigator & { standalone?: boolean }).standalone;
    const isIPhoneSafari = /iPhone/.test(ua) && /Version\/[\d.]+.*Safari\//.test(ua)
      && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    if (!isIPhoneSafari || standalone) return;
    try {
      if (localStorage.getItem(dismissalKey)) return;
    } catch {
      // The hint can still be dismissed for this visit.
    }
    setShowHint(true);
  }, []);

  if (!showHint) return null;

  return <aside className="dibs-install-hint" aria-label="Install Dibs on iPhone">
    <p><strong>Keep Dibs handy.</strong> In Safari, tap Share, then Add to Home Screen.</p>
    <button type="button" aria-label="Dismiss install hint" onClick={() => {
      setShowHint(false);
      try { localStorage.setItem(dismissalKey, "1"); } catch { /* Storage can be unavailable. */ }
    }}>×</button>
  </aside>;
}
