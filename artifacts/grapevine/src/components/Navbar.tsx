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
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-50 w-full"
    >
      <div className="glass-nav border-b border-white/10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-xl tracking-tight">
            <motion.div
              whileHover={{ scale: 1.05, rotate: -3 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center rounded-lg text-base font-black shadow-sm"
            >
              G
            </motion.div>
            <span className="font-serif">The Grapevine</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <motion.span
                  whileHover={{ scale: 1.02 }}
                  className={`relative px-4 py-2 rounded-lg block transition-colors ${
                    location === item.href
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {location === item.href && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute inset-0 bg-primary/8 rounded-lg"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.span>
              </Link>
            ))}

            <div className="w-px h-5 bg-border/60 mx-2" />

            <Link href="/search">
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/8">
                <Search className="w-4 h-4" />
              </Button>
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === "owner" && (
                  <Link href="/owner">
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/8" title="Owner Panel">
                      <Crown className="w-4 h-4 text-primary" />
                    </Button>
                  </Link>
                )}
                {(user.role === "admin" || user.role === "owner") && (
                  <Link href="/admin">
                    <Button size="sm" className="rounded-full shadow-sm">
                      <Shield className="w-3.5 h-3.5 mr-1.5" />
                      Desk
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-foreground">
                  <LogIn className="w-4 h-4 mr-1.5" />
                  Sign in
                </Button>
              </Link>
            )}
          </nav>

          {/* Mobile Nav */}
          <div className="md:hidden flex items-center gap-1">
            <Link href="/search">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Search className="w-4 h-4" />
              </Button>
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] glass-nav border-l border-white/10">
                <div className="font-serif font-bold text-2xl text-primary mb-8 mt-4">The Grapevine</div>
                <nav className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <span className={`block px-4 py-3 rounded-xl transition-all text-base ${
                        location === item.href
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-foreground hover:bg-muted/50"
                      }`}>
                        {item.label}
                      </span>
                    </Link>
                  ))}
                  <div className="border-t border-border/50 my-2" />
                  {user ? (
                    <>
                      {(user.role === "admin" || user.role === "owner") && (
                        <Link href="/admin">
                          <span className="block px-4 py-3 rounded-xl text-base hover:bg-muted/50 transition-all">
                            Editor's Desk
                          </span>
                        </Link>
                      )}
                      {user.role === "owner" && (
                        <Link href="/owner">
                          <span className="block px-4 py-3 rounded-xl text-base hover:bg-muted/50 transition-all text-primary">
                            Owner Panel
                          </span>
                        </Link>
                      )}
                    </>
                  ) : (
                    <Link href="/login">
                      <span className="block px-4 py-3 rounded-xl text-base hover:bg-muted/50 transition-all">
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
