import { watchPhoneDesktopMode } from "@/lib/phoneDesktopMode";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { lazy, Suspense, useState, useEffect } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { SplashScreen as CapSplashScreen } from "@capacitor/splash-screen";
import { supabase } from "@/integrations/supabase/client";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import MobileLayout from "@/components/layout/MobileLayout";
import LoadingScreen from "@/components/states/LoadingScreen";
import SplashScreen from "@/components/states/SplashScreen";
import { PushNotificationsProvider } from "@/hooks/usePushNotifications";
import CookieConsentBanner from "@/components/web/CookieConsentBanner";

// Mic component intern: marchează app-ul ca "ready" când auth a terminat de inițializat,
// astfel încât watchdog-ul de pornire să nu mai declanșeze un reload de siguranță.
const StartupReadyMarker = () => {
  const { loading } = useAuth();
  useEffect(() => {
    if (!loading) {
      sessionStorage.setItem("pyro-startup-ready", "1");
      sessionStorage.removeItem("pyro-startup-reload-attempt");
    }
  }, [loading]);
  return null;
};

const Index = lazy(() => import("./pages/Index"));
const ChapterPage = lazy(() => import("./pages/ChapterPage"));

const ChapterTheoryPage = lazy(() => import("./pages/ChapterTheoryPage"));
const LessonPage = lazy(() => import("./pages/LessonPage"));
const LeaderboardPage = lazy(() => import("./pages/LeaderboardPage"));
const ProblemsPage = lazy(() => import("./pages/ProblemsPage"));
const ProblemSolvePage = lazy(() => import("./pages/ProblemSolvePage"));
const TandemPage = lazy(() => import("./pages/TandemPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));

const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const TermsOfUsePage = lazy(() => import("./pages/TermsOfUsePage"));
const DeleteAccountPage = lazy(() => import("./pages/DeleteAccountPage"));
const SupportPage = lazy(() => import("./pages/SupportPage"));

import RealEmailReminderDialog from "@/components/RealEmailReminderDialog";
import AppUpdateDialog from "@/components/AppUpdateDialog";

const ManualLessonPage = lazy(() => import("./pages/ManualLessonPage"));
const TakeTestPage = lazy(() => import("./pages/TakeTestPage"));
const SkipChallengePage = lazy(() => import("./pages/SkipChallengePage"));
const UnsubscribePage = lazy(() => import("./pages/UnsubscribePage"));
const AboutPage = lazy(() => import("./pages/web/AboutPage"));
const ContactPage = lazy(() => import("./pages/web/ContactPage"));
const StudentTutorialsIndex = lazy(() => import("./pages/web/StudentTutorialsIndex"));
const StudentTutorialDetail = lazy(() => import("./pages/web/StudentTutorialDetail"));
const TeacherTutorialsIndex = lazy(() => import("./pages/web/TeacherTutorialsIndex"));
const TeacherTutorialDetail = lazy(() => import("./pages/web/TeacherTutorialDetail"));
const LearnIndexPage = lazy(() => import("./pages/web/LearnIndexPage"));
const LearnGradePage = lazy(() => import("./pages/web/LearnGradePage"));
const LearnChapterPage = lazy(() => import("./pages/web/LearnChapterPage"));
const LessonArticlePage = lazy(() => import("./pages/web/LessonArticlePage"));
const PseudocodeIndexPage = lazy(() => import("./pages/web/PseudocodeIndexPage"));
const PseudocodeEditorPage = lazy(() => import("./pages/web/PseudocodeEditorPage"));
const SimulatorIndexPage = lazy(() => import("./pages/web/SimulatorIndexPage"));
const SimulatorPage = lazy(() => import("./pages/web/SimulatorPage"));
const PseudocodeSimulatorPage = lazy(() => import("./pages/web/PseudocodeSimulatorPage"));
const PseudocodeLessonPage = lazy(() => import("./pages/web/PseudocodeLessonPage"));
const PseudocodeProblemPage = lazy(() => import("./pages/web/PseudocodeProblemPage"));
import WebOnly from "./components/web/WebOnly";
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

// Pages that show bottom navigation
const MAIN_PAGES = ["/", "/leaderboard", "/problems"];

const AppRoutes = () => {
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  // Pe "/" fără cont se afișează pagina publică de prezentare, fără bara de jos.
  const isPublicLanding = location.pathname === "/" && !authLoading && !user;
  const isMainPage = MAIN_PAGES.includes(location.pathname) && !isPublicLanding;

  // Aspectul în relief (index.css) e doar pentru aplicație, nu și pentru paginile publice văzute fără cont.
  const isAppUi = !!user || Capacitor.isNativePlatform();
  useEffect(() => {
    document.documentElement.toggleAttribute("data-app-ui", isAppUi);
    if (isAppUi) return watchPhoneDesktopMode();
  }, [isAppUi]);

  const content = (
    <Suspense fallback={<LoadingScreen />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/chapter/:chapterId" element={<ChapterPage />} />
          
          <Route path="/chapter/:chapterId/theory" element={<ChapterTheoryPage />} />
          <Route path="/lesson/:lessonId" element={<LessonPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/problems" element={<ProblemsPage />} />
          <Route path="/problem/:problemId" element={<ProblemSolvePage />} />
          <Route path="/tandem/:challengeId" element={<TandemPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-use" element={<TermsOfUsePage />} />
          <Route path="/delete-account" element={<DeleteAccountPage />} />
          <Route path="/support" element={<SupportPage />} />
          
          <Route path="/test/:assignmentId" element={<TakeTestPage />} />
          <Route path="/manual/:lessonId" element={<ManualLessonPage />} />
          <Route path="/skip-challenge/:lessonId" element={<SkipChallengePage />} />
          <Route path="/unsubscribe" element={<UnsubscribePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/invata" element={<WebOnly><LearnIndexPage /></WebOnly>} />
          <Route path="/invata/clasa-9" element={<WebOnly><LearnGradePage grade={9} /></WebOnly>} />
          <Route path="/invata/clasa-10" element={<WebOnly><LearnGradePage grade={10} /></WebOnly>} />
          <Route path="/invata/clasa-11" element={<WebOnly><LearnGradePage grade={11} /></WebOnly>} />
          <Route path="/invata/:slug" element={<WebOnly><LearnChapterPage /></WebOnly>} />
          <Route path="/invata/:slug/:article" element={<WebOnly><LessonArticlePage /></WebOnly>} />
          <Route path="/simulatoare" element={<WebOnly><SimulatorIndexPage /></WebOnly>} />
          <Route path="/simulatoare/:slug" element={<WebOnly><SimulatorPage /></WebOnly>} />
          <Route path="/pseudocod" element={<WebOnly><PseudocodeIndexPage /></WebOnly>} />
          <Route path="/pseudocod/editor" element={<WebOnly><PseudocodeEditorPage /></WebOnly>} />
          <Route path="/pseudocod/simulator" element={<WebOnly><PseudocodeSimulatorPage /></WebOnly>} />
          <Route path="/pseudocod/lectii/:slug" element={<WebOnly><PseudocodeLessonPage /></WebOnly>} />
          <Route path="/pseudocod/probleme/:slug" element={<WebOnly><PseudocodeProblemPage /></WebOnly>} />
          <Route path="/tutoriale/elevi" element={<StudentTutorialsIndex />} />
          <Route path="/tutoriale/elevi/:slug" element={<StudentTutorialDetail />} />
          <Route path="/tutoriale/profesori" element={<TeacherTutorialsIndex />} />
          <Route path="/tutoriale/profesori/:slug" element={<TeacherTutorialDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );

  return (
    <>
      {isMainPage ? <MobileLayout>{content}</MobileLayout> : content}
      <RealEmailReminderDialog />
      <AppUpdateDialog />
      <CookieConsentBanner />
    </>
  );
};

// Handle deep link OAuth tokens
const handleDeepLinkUrl = async (url: string) => {
  try {
    const parsedUrl = new URL(url);
    const hashPart = parsedUrl.hash ? parsedUrl.hash.slice(1) : "";
    const searchPart = parsedUrl.search ? parsedUrl.search.slice(1) : "";
    const params = new URLSearchParams(hashPart || searchPart);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    const code = params.get("code");

    if (accessToken && refreshToken) {
      await Browser.close().catch(() => undefined);
      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      return;
    }

    if (code) {
      await Browser.close().catch(() => undefined);
      await supabase.auth.exchangeCodeForSession(code);
    }
  } catch (error) {
    console.error('Error handling deep link auth:', error);
  }
};

const AppComponent = () => {
  const [showSplash, setShowSplash] = useState(() => {
    const shown = sessionStorage.getItem("pyro-splash-shown");
    return !shown;
  });

  useEffect(() => {
    // Ascundem splash-ul nativ DOAR după ce browser-ul a făcut primul paint real
    // (2 rAF garantează commit DOM + paint). Dacă-l ascundem prea devreme,
    // utilizatorul vede ecran negru — exact problema raportată după update Android.
    if (Capacitor.isNativePlatform()) {
      let cancelled = false;
      const hideNow = () =>
        CapSplashScreen.hide({ fadeOutDuration: 200 }).catch(() => undefined);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) hideNow();
        });
      });

      // Plasă de siguranță: chiar dacă rAF nu s-a declanșat (rar, dar posibil
      // pe WebView-uri foarte lente), ascundem oricum după 6s ca să nu blocăm.
      const safety = setTimeout(hideNow, 6000);

      // Best-effort cleanup: marcăm cancelled pentru rAF-ul care eventual mai vine
      // (deja nu mai contează, hide e idempotent).
      void (() => {
        cancelled = false; // noop, păstrat pentru claritate
      });
      void safety;
    }

    if (showSplash) {
      const timer = setTimeout(() => {
        setShowSplash(false);
        sessionStorage.setItem("pyro-splash-shown", "true");
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  // Watchdog de pornire: dacă după N secunde aplicația încă nu a depășit
  // splash-ul/loading-ul inițial, facem un singur reload controlat.
  // Pe native (iOS/Android) folosim un timeout mai mare ca să nu întrerupem
  // restaurarea sesiunii pe device-uri lente.
  useEffect(() => {
    const RELOAD_FLAG = "pyro-startup-reload-attempt";
    const READY_FLAG = "pyro-startup-ready";
    const isNative = Capacitor.isNativePlatform();
    const timeoutMs = isNative ? 8000 : 7000;

    const watchdog = setTimeout(() => {
      const alreadyReloaded = sessionStorage.getItem(RELOAD_FLAG);
      const isReady = sessionStorage.getItem(READY_FLAG);
      if (isReady) return;
      if (alreadyReloaded) return; // nu intrăm în buclă

      // Heuristică ecran negru: dacă root-ul React nu are nimic randat după
      // timeout, înseamnă că WebView-ul e blocat (tipic la prima deschidere
      // după update Android). În acest caz facem un reload — sesiunea
      // Supabase e oricum persistată în @capacitor/preferences și va fi
      // rehidratată de installNativeAuthPersistence la următorul boot.
      const root = document.getElementById("root");
      const hasContent = !!root && root.childElementCount > 0;
      if (hasContent) return;

      sessionStorage.setItem(RELOAD_FLAG, String(Date.now()));
      try {
        window.location.reload();
      } catch {
        // ignore
      }
    }, timeoutMs);

    return () => clearTimeout(watchdog);
  }, []);

  // Marcajul de "ready" este făcut de <StartupReadyMarker /> când auth a terminat.
  // Astfel watchdog-ul declanșează un reload doar dacă pornirea (auth/restore) este blocată,
  // nu și pentru splash-ul vizual.

  // Listen for deep link events on native platforms
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    // Handle URL that opened the app
    CapApp.getLaunchUrl().then((result) => {
      if (result?.url) {
        handleDeepLinkUrl(result.url);
      }
    });

    // Handle URL while app is running
    const listener = CapApp.addListener('appUrlOpen', (event) => {
      if (event.url) {
        handleDeepLinkUrl(event.url);
      }
    });

    return () => {
      listener.then(l => l.remove());
    };
  }, []);

  if (showSplash) return <SplashScreen />;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StartupReadyMarker />
        <PushNotificationsProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <MotionConfig reducedMotion="user"><AppRoutes /></MotionConfig>
          </BrowserRouter>
        </TooltipProvider>
        </PushNotificationsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default AppComponent;
