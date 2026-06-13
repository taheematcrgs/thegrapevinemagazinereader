import { Link } from "wouter";
import { useSiteSettings } from "@/lib/site-settings";

export function Footer() {
  const { settings } = useSiteSettings();
  const siteName = settings?.siteName ?? "The Grapevine";
  const schoolName = settings?.schoolName ?? "Colchester Royal Grammar School";
  const aboutText = settings?.aboutText ?? "Written, edited, and published by the students, for the students.";

  return (
    <footer className="mt-16 border-t"
      style={{
        background: "rgba(255,255,255,0.50)",
        backdropFilter: "blur(40px) saturate(1.8)",
        WebkitBackdropFilter: "blur(40px) saturate(1.8)",
        borderTop: "1px solid rgba(255,255,255,0.55)",
      }}
    >
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="font-bold text-2xl tracking-tight text-primary mb-4 block">
              {siteName}
            </Link>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              The official school magazine of {schoolName}. {aboutText}
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wide">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/categories" className="hover:text-primary transition-colors">Issues</Link></li>
              <li><Link href="/search" className="hover:text-primary transition-colors">Search</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wide">Contribute</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/admin" className="hover:text-primary transition-colors">Editor Login</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Submission Guidelines</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">About the Team</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-black/8 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© {new Date().getFullYear()} {schoolName}. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
