// src/shared/lib/iubenda.ts
interface IubendaCookieSolution {
  csReady?: boolean;
  cs?: {
    api?: {
      showBanner: () => void;
    };
  };
}

declare global {
  interface Window {
    _iub?: IubendaCookieSolution;
  }
}

export function showCookieBanner(): boolean {
  if (typeof window === "undefined") return false;

  const iubenda = window._iub;
  if (!iubenda?.csReady || !iubenda.cs?.api?.showBanner) return false;

  try {
    iubenda.cs.api.showBanner();
    return true;
  } catch {
    // Il link resta navigabile se il servizio non riesce ad aprire il banner.
    return false;
  }
}
