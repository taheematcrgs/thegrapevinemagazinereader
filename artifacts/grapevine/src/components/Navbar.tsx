import { Link, useLocation } from "wouter";
import { Search, Menu, LogIn, Crown, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { useSiteSettings } from "@/lib/site-settings";
import { motion } from "framer-motion";

export function Navbar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { settings } = useSiteSettings();

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Issues", href: "/categories" },
    { label: "Search", href: "/search" },
  ];

  const logoLetter = settings.logoLetter || "G";
  const logoImageUrl = settings.logoImageUrl;
  const siteName = settings.siteName || "The Grapevine";
  const accentColor = settings.accentColor || "#e11d48";

  const LogoBadge = () => (
    <motion.div
      whileHover={{ scale: 1.08, rotate: -4 }}
      transition={{ type: "spring", stiffness: 420, damping: 20 }}
      className="w-8 h-8 text-white flex items-center justify-center rounded-[10px] text-base font-black shadow-sm overflow-hidden flex-shrink-0"
      style={{ backgroundColor: accentColor }}
    >
      {logoImageUrl ? (
        <img src={logoImageUrl} alt="logo" className="w-full h-full object-cover" />
      ) : (
        logoLetter.charAt(0).toUpperCase()
      )}
    </motion.div>
  );

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-50 w-full"
    >
      <div
        className="w-full"
        style={{
          background: "rgba(255, 255, 255, 0.62)",
          backdropFilter: "blur(64px) saturate(2.4) brightness(1.1)",
          WebkitBackdropFilter: "blur(64px) saturate(2.4) brightness(1.1)",
          borderBottom: "1px solid rgba(255,255,255,0.68)",
          boxShadow: [
            "inset 0 1px 0 0 rgba(255,255,255,0.95)",
            "inset 0 -1px 0 0 rgba(0,0,0,0.04)",
            "0 1px 0 0 rgba(0,0,0,0.04)",
            "0 4px 24px rgba(0,0,0,0.06)",
            "0 1px 4px rgba(0,0,0,0.03)",
          ].join(", "),
        }}
      >
        <div className="container mx-auto px-4 h-[58px] flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 font-bold text-xl tracking-tight flex-shrink-0">
            <LogoBadge />
            <span className="font-bold hidden sm:block">{siteName}</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-0.5 text-sm font-medium">
            {navItems.map(item => (
              <Link key={item.href} href={item.href}>
                <motion.span
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className={`relative px-4 py-1.5 rounded-full block transition-colors cursor-pointer ${
                    location === item.href
                      ? "text-primary font-semibold"
                      : "text-foreground/70 hover:text-foreground"
                  }`}
                >
                  {location === item.href && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: `${accentColor}1A`,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.7), 0 1px 4px ${accentColor}20`,
                        border: `1px solid ${accentColor}26`,
                      }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.span>
              </Link>
            ))}
          </nav>

          {/* Right side: desktop */}
          <div className="hidden md:flex items-center gap-1.5">
            <Link href="/search">
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-foreground/60 hover:text-foreground transition-colors"
                style={{ background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.06)" }}
              >
                <Search className="w-4 h-4" />
              </motion.button>
            </Link>

            {user ? (
              <Link href={user.role === "owner" ? "/owner" : "/admin"}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold text-white shadow-sm"
                  style={{ backgroundColor: accentColor }}
                >
                  {user.role === "owner" ? <Crown className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                  {user.role === "owner" ? "Owner" : "Admin"}
                </motion.button>
              </Link>
            ) : (
              <Link href="/login">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold text-white shadow-sm"
                  style={{ backgroundColor: accentColor }}
                >
                  <LogIn className="w-3.5 h-3.5" /> Sign in
                </motion.button>
              </Link>
            )}
          </div>

          {/* Mobile right: search + hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <Link href="/search">
              <motion.button
                whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-foreground/60 hover:text-foreground"
                style={{ background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.06)" }}
              >
                <Search className="w-4 h-4" />
              </motion.button>
            </Link>

            <Sheet>
              <SheetTrigger asChild>
                <motion.button
                  whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-foreground/60 hover:text-foreground"
                  style={{ background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.06)" }}
                >
                  <Menu className="w-4 h-4" />
                </motion.button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72"
                style={{
                  background: "rgba(255,255,255,0.88)",
                  backdropFilter: "blur(64px) saturate(2)",
                  WebkitBackdropFilter: "blur(64px) saturate(2)",
                }}>
                <div className="flex flex-col gap-1 mt-8">
                  <div className="flex items-center gap-2 px-4 mb-6">
                    <div className="w-8 h-8 rounded-[10px] text-white flex items-center justify-center font-black overflow-hidden"
                      style={{ backgroundColor: accentColor }}>
                      {logoImageUrl ? <img src={logoImageUrl} alt="logo" className="w-full h-full object-cover" /> : logoLetter.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-bold text-lg">{siteName}</span>
                  </div>
                  {navItems.map(item => (
                    <Link key={item.href} href={item.href}>
                      <div className={`px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                        location === item.href ? "text-primary bg-primary/8" : "text-foreground/80 hover:text-foreground hover:bg-black/5"
                      }`}>
                        {item.label}
                      </div>
                    </Link>
                  ))}
                  <div className="border-t border-black/8 mt-3 pt-3">
                    {user ? (
                      <Link href={user.role === "owner" ? "/owner" : "/admin"}>
                        <div className="flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-white"
                          style={{ backgroundColor: accentColor }}>
                          {user.role === "owner" ? <Crown className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                          {user.role === "owner" ? "Owner Panel" : "Admin Panel"}
                        </div>
                      </Link>
                    ) : (
                      <Link href="/login">
                        <div className="flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-white"
                          style={{ backgroundColor: accentColor }}>
                          <LogIn className="w-4 h-4" /> Sign in
                        </div>
                      </Link>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
