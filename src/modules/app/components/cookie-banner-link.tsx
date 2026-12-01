// src/modules/app/components/cookie-banner-link.tsx
import type { MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { showCookieBanner } from "@/shared/lib/iubenda";

export function CookieBannerLink() {
  const { t } = useTranslation();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (showCookieBanner()) event.preventDefault();
  }

  return (
    <a
      href="https://www.iubenda.com/privacy-policy/94157635/cookie-policy"
      onClick={handleClick}
      className="cookie-preferences-button"
    >
      {t("privacy.cookiePreferences")}
    </a>
  );
}
