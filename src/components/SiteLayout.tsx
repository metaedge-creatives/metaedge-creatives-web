import { useRouterState } from "@tanstack/react-router";
import { motion, useScroll, useSpring, MotionGlobalConfig } from "framer-motion";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import PublishedPageLayout from "@/components/editor/PublishedPageLayout";
import PageContentEdits from "@/components/editor/PageContentEdits";
import WebsiteTheme from "@/components/WebsiteTheme";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { useLocation } from "@/lib/wouter-compat";
import { useClientAuth } from "@/hooks/use-client-auth";
import techBg from "@/assets/tech-bg.webp";

// Until the page has finished loading in the browser, entrance animations run
// instantly. Together with the [data-hydrated] rule in styles.css this keeps
// server-rendered content visible instead of blank while scripts load.
if (typeof window !== "undefined") MotionGlobalConfig.instantAnimations = true;

const LiveChatWidget = lazy(() => import("@/components/LiveChatWidget"));

function ProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-primary z-[100] origin-left"
      style={{ scaleX }}
    />
  );
}

function ChatWidgetWithClientInfo() {
  const { user } = useClientAuth();
  return (
    <Suspense fallback={null}>
      <LiveChatWidget clientName={user?.name} clientEmail={user?.email} />
    </Suspense>
  );
}

// Each page change fades/slides the new page in so navigation feels smooth.
function PageTransition({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return (
    <motion.div
      key={location}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const isAdmin = useRouterState({ select: (r) => r.location.pathname.startsWith("/admin") });
  useEffect(() => {
    setMounted(true);
    document.documentElement.setAttribute("data-hydrated", "");
    const t = window.setTimeout(() => {
      MotionGlobalConfig.instantAnimations = false;
    }, 400);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <TooltipProvider>
      <div className="relative">
        {!isAdmin && (
          <div
            className="fixed inset-0 z-0 pointer-events-none"
            style={{
              backgroundImage: `url(${techBg})`,
              backgroundSize: "800px 800px",
              backgroundRepeat: "repeat",
              opacity: 0.65,
            }}
          />
        )}
        <div className={`relative z-[1] ${isAdmin ? "" : "website-public"}`}>
          {!isAdmin && <WebsiteTheme />}
          <ScrollToTop />
          {!isAdmin && <ProgressBar />}
          <Toaster />
          {!isAdmin && <Header />}
          {isAdmin ? (
            children
          ) : (
            <PageTransition>
              <main className="site-page-content">
                <PublishedPageLayout>{children}</PublishedPageLayout>
              </main>
              <PageContentEdits />
            </PageTransition>
          )}
          {mounted && !isAdmin && <ChatWidgetWithClientInfo />}
          {!isAdmin && <Footer />}
        </div>
      </div>
    </TooltipProvider>
  );
}
