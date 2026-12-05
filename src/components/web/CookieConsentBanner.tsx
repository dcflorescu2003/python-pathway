import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { loadAdSense } from "@/lib/cookieConsent";

// The published Google CMP replaces the local banner and owns TCF consent.
// Route changes let a visit starting on /auth load it upon entering content.
const CookieConsentBanner = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    loadAdSense();
  }, [pathname]);
  return null;
};

export default CookieConsentBanner;
