import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "wouter";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Article from "@/pages/Article";
import Categories from "@/pages/Categories";
import CategoryListing from "@/pages/CategoryListing";
import Search from "@/pages/Search";
import Admin from "@/pages/Admin";
import Login from "@/pages/Login";
import OwnerPanel from "@/pages/OwnerPanel";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthProvider } from "@/lib/auth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SiteSettingsProvider } from "@/lib/site-settings";

const queryClient = new QueryClient();

const pageVariants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}

function LiquidBackground() {
  return (
    <div className="liquid-bg" aria-hidden="true">
      <div className="liquid-orb liquid-orb-1" />
      <div className="liquid-orb liquid-orb-2" />
      <div className="liquid-orb liquid-orb-3" />
      <div className="liquid-orb liquid-orb-4" />
    </div>
  );
}

function Router() {
  const [location] = useLocation();
  const isFullPage = location === "/login";

  return (
    <div className="min-h-screen flex flex-col relative">
      <LiquidBackground />
      <div className="relative z-10 flex flex-col min-h-screen">
        {!isFullPage && <Navbar />}
        <main className="flex-grow">
          <AnimatePresence mode="wait">
            <Switch key={location}>
              <Route path="/">
                <AnimatedPage><Home /></AnimatedPage>
              </Route>
              <Route path="/articles/:id">
                <AnimatedPage><Article /></AnimatedPage>
              </Route>
              <Route path="/categories">
                <AnimatedPage><Categories /></AnimatedPage>
              </Route>
              <Route path="/categories/:slug">
                <AnimatedPage><CategoryListing /></AnimatedPage>
              </Route>
              <Route path="/search">
                <AnimatedPage><Search /></AnimatedPage>
              </Route>
              <Route path="/login">
                <AnimatedPage><Login /></AnimatedPage>
              </Route>
              <Route path="/admin">
                <AnimatedPage>
                  <ProtectedRoute requireRole="admin">
                    <Admin />
                  </ProtectedRoute>
                </AnimatedPage>
              </Route>
              <Route path="/owner">
                <AnimatedPage>
                  <ProtectedRoute requireRole="owner">
                    <OwnerPanel />
                  </ProtectedRoute>
                </AnimatedPage>
              </Route>
              <Route>
                <AnimatedPage><NotFound /></AnimatedPage>
              </Route>
            </Switch>
          </AnimatePresence>
        </main>
        {!isFullPage && <Footer />}
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <SiteSettingsProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </SiteSettingsProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
