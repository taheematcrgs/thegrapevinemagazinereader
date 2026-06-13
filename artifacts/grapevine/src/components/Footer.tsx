import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-card border-t py-12 mt-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="font-serif font-bold text-2xl tracking-tight text-primary mb-4 block">
              The Grapevine
            </Link>
            <p className="text-muted-foreground max-w-sm">
              The official school magazine of Clitheroe Royal Grammar School. 
              Written, edited, and published by the students, for the students.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-foreground">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/categories" className="hover:text-primary transition-colors">Categories</Link></li>
              <li><Link href="/search" className="hover:text-primary transition-colors">Search</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-foreground">Contribute</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/admin" className="hover:text-primary transition-colors">Editor Login</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Submission Guidelines</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">About the Team</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Clitheroe Royal Grammar School. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary">Privacy Policy</a>
            <a href="#" className="hover:text-primary">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
