import { Link, useLocation } from "wouter";
import { Search, Menu, LogIn, Crown, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { motion } from "framer-motion";

export function Navbar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Issues", href: "/categories" },
    { label: "Search", href: "/search" },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-50 w-full"
    >
      {/* Apple-style liquid glass bar */}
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
            <motion.div
              whileHover={{ scale: 1.08, rotate: -4 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center rounded-[10px] text-base font-black shadow-sm"
            >
              G
            </motion.div>
            <span className="font-serif hidden sm:block">The Grapevine</span>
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
                        background: "rgba(225,29,72,0.10)",
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7), 0 1px 4px rgba(225,29,72,0.12)",
                        border: "1px solid rgba(225,29,72,0.15)",
                      }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.span>
              </Link>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="hidden md:flex items-center gap-1.5">
            <Link href="/search">
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-foreground/60 hover:text-foreground transition-colors"
                style={{
                  background: "rgba(0,0,0,0.05)",
                  border: "1px solid rgba(0,0,0,0.06)",
                }}
              >
                <Search className="w-4 h-4" />
              </motion.button>
            </Link>

            {user ? (
              <div className="flex items-center gap-1.5">
                {user.role === "owner" && (
                  <Link href="/owner">
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.95 }}
                      title="Owner Panel"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-primary transition-colors"
                      style={{
                        background: "rgba(225,29,72,0.10)",
                        border: "1px solid rgba(225,29,72,0.18)",
                      }}
                    >
                      <Crown className="w-4 h-4" />
                    </motion.button>
                  </Link>
                )}
                {(user.role === "admin" || user.role === "owner") && (
                  <Link href="/admin">
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold text-primary-foreground shadow-sm transition-all"
                      style={{
                        background: "linear-gradient(135deg, hsl(348 90% 50%), hsl(348 90% 42%))",
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), 0 2px 8px rgba(225,29,72,0.30)",
                      }}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      Desk
                    </motion.button>
                  </Link>
                )}
              </div>
            ) : (
              <Link href="/login">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
                  style={{
                    background: "rgba(0,0,0,0.05)",
                    border: "1px solid rgba(0,0,0,0.07)",
                  }}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign in
                </motion.button>
              </Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center gap-1">
            <Link href="/search">
              <Button variant="ghost" size="icon" className="rounded-full w-8 h-8">
                <Search className="w-4 h-4" />
              </Button>
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full w-8 h-8">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[280px] border-l border-white/30"
                style={{
                  background: "rgba(255,255,255,0.75)",
                  backdropFilter: "blur(64px) saturate(2.2)",
                  WebkitBackdropFilter: "blur(64px) saturate(2.2)",
                }}
              >
                <div className="font-serif font-bold text-2xl text-primary mb-8 mt-4">The Grapevine</div>
                <nav className="flex flex-col gap-1">
                  {navItems.map(item => (
                    <Link key={item.href} href={item.href}>
                      <span className={`block px-4 py-3 rounded-2xl transition-all text-base cursor-pointer ${
                        location === item.href
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-foreground hover:bg-black/5"
                      }`}>
                        {item.label}
                      </span>
                    </Link>
                  ))}
                  <div className="border-t border-black/8 my-2" />
                  {user ? (
                    <>
                      {(user.role === "admin" || user.role === "owner") && (
                        <Link href="/admin">
                          <span className="block px-4 py-3 rounded-2xl text-base hover:bg-black/5 transition-all cursor-pointer">
                            Editor's Desk
                          </span>
                        </Link>
                      )}
                      {user.role === "owner" && (
                        <Link href="/owner">
                          <span className="block px-4 py-3 rounded-2xl text-base hover:bg-black/5 transition-all cursor-pointer text-primary font-semibold">
                            Owner Panel
                          </span>
                        </Link>
                      )}
                    </>
                  ) : (
                    <Link href="/login">
                      <span className="block px-4 py-3 rounded-2xl text-base hover:bg-black/5 transition-all cursor-pointer">
                        Sign in
                      </span>
                    </Link>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
