import { useState, useEffect } from "react";
import { useAuth, useAuthFetch } from "@/lib/auth";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Crown, Trash2, Plus, Loader2, LogOut, ArrowLeft, Shield, User, Settings, UserCog, Globe, Palette, BookOpen, Navigation } from "lucide-react";
import { Link } from "wouter";
import { useSiteSettings } from "@/lib/site-settings";

interface AdminUser { id: number; email: string; name: string | null; role: string; }

const tabVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.18 } },
};

function SectionCard({ title, description, icon: Icon, children }: {
  title: string; description?: string; icon?: any; children: React.ReactNode;
}) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-black/6"
        style={{ background: "rgba(255,255,255,0.4)" }}>
        <div className="flex items-center gap-2.5">
          {Icon && <Icon className="w-4 h-4 text-primary" />}
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        {description && <p className="text-xs text-muted-foreground mt-0.5 ml-6">{description}</p>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

export default function OwnerPanel() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"team" | "site" | "account">("team");

  if (user?.role !== "owner") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Crown className="w-16 h-16 text-primary/30 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Owner Access Only</h1>
          <p className="text-muted-foreground mb-6">This panel is reserved for the magazine owner.</p>
          <Link href="/"><Button variant="outline">Go Home</Button></Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "team" as const, label: "Team", icon: Shield },
    { id: "site" as const, label: "Website Editor", icon: Globe },
    { id: "account" as const, label: "My Account", icon: UserCog },
  ];

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Crown className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Owner Panel</h1>
            <p className="text-sm text-muted-foreground">Full control over The Grapevine</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Link href="/admin">
            <Button variant="outline" size="sm" className="glass-card">
              <ArrowLeft className="w-4 h-4 mr-2" /> Editor's Desk
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={async () => { await logout(); setLocation("/"); }}>
            <LogOut className="w-4 h-4 mr-2" /> Sign out
          </Button>
        </div>
      </motion.div>

      {/* Tab bar — scrollable on mobile */}
      <div className="overflow-x-auto pb-1 mb-8">
        <div className="flex gap-1 p-1 rounded-2xl w-fit min-w-max"
          style={{
            background: "rgba(255,255,255,0.22)",
            backdropFilter: "blur(40px) saturate(1.8)",
            WebkitBackdropFilter: "blur(40px) saturate(1.8)",
            border: "1px solid rgba(255,255,255,0.45)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)",
          }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab} variants={tabVariants} initial="hidden" animate="visible" exit="exit">
          {activeTab === "team" && <TeamTab />}
          {activeTab === "site" && <WebsiteEditorTab />}
          {activeTab === "account" && <AccountTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function TeamTab() {
  const authFetch = useAuthFetch();
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({ email: "", password: "", role: "admin" });
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await authFetch("/users");
      if (res.ok) setUsers(await res.json());
    } catch {}
    setIsLoading(false);
  };

  useEffect(() => { loadUsers(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const res = await authFetch("/users", { method: "POST", body: JSON.stringify(formData) });
      if (res.ok) {
        toast({ title: "Team member added!" });
        setFormData({ email: "", password: "", role: "admin" });
        await loadUsers();
      } else {
        const err = await res.json().catch(() => ({}));
        toast({ title: "Error", description: err.error || "Could not create user", variant: "destructive" });
      }
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    setIsCreating(false);
  };

  const handleDelete = async (id: number, email: string) => {
    if (!confirm(`Remove ${email} from the team?`)) return;
    setDeletingId(id);
    try {
      const res = await authFetch(`/users/${id}`, { method: "DELETE" });
      if (res.ok || res.status === 204) {
        toast({ title: "Team member removed" });
        setUsers(prev => prev.filter(u => u.id !== id));
      } else {
        const err = await res.json().catch(() => ({}));
        toast({ title: "Error", description: err.error || "Could not remove user", variant: "destructive" });
      }
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    setDeletingId(null);
  };

  const admins = users.filter(u => u.role === "admin");
  const owners = users.filter(u => u.role === "owner");

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold mb-1">Editorial Team</h2>
          <p className="text-sm text-muted-foreground">People who can access the Editor's Desk</p>
        </div>
        {isLoading ? (
          <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}</div>
        ) : (
          <div className="space-y-2">
            {owners.map((u, i) => (
              <motion.div key={u.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }} className="glass-card rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Crown className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="font-medium text-sm truncate">{u.name || u.email}</p>
                  {u.name && <p className="text-xs text-muted-foreground truncate">{u.email}</p>}
                  <p className="text-xs text-primary font-medium">Owner</p>
                </div>
              </motion.div>
            ))}
            {admins.map((u, i) => (
              <motion.div key={u.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.97 }} transition={{ delay: i * 0.05 }}
                className="glass-card rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <Shield className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-grow min-w-0">
                  <p className="font-medium text-sm truncate">{u.name || u.email}</p>
                  {u.name && <p className="text-xs text-muted-foreground truncate">{u.email}</p>}
                  <p className="text-xs text-muted-foreground capitalize">{u.role}</p>
                </div>
                <Button variant="ghost" size="sm" className="flex-shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(u.id, u.email)} disabled={deletingId === u.id}>
                  {deletingId === u.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                </Button>
              </motion.div>
            ))}
            {admins.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <User className="w-8 h-8 mx-auto mb-2 opacity-30" />No editors added yet
              </div>
            )}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-1">Add Team Member</h2>
        <p className="text-sm text-muted-foreground mb-5">Give someone access to edit the magazine</p>
        <div className="glass-card rounded-2xl p-6">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input type="email" required value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="glass-input" placeholder="editor@crgs.co.uk" />
            </div>
            <div className="space-y-2">
              <Label>Temporary Password</Label>
              <Input type="password" required minLength={6} value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                className="glass-input" placeholder="At least 6 characters" />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={formData.role} onValueChange={v => setFormData({ ...formData, role: v })}>
                <SelectTrigger className="glass-input"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin — can edit articles & issues</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={isCreating} className="w-full">
              {isCreating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Add to Team
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

function WebsiteEditorTab() {
  const { settings, refresh } = useSiteSettings();
  const authFetch = useAuthFetch();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    siteName: "",
    tagline: "",
    schoolName: "",
    aboutText: "",
    accentColor: "#e11d48",
    logoLetter: "G",
    logoImageUrl: "",
    latestSectionTitle: "Latest Stories",
    heroTagline: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName,
        tagline: settings.tagline,
        schoolName: settings.schoolName,
        aboutText: settings.aboutText,
        accentColor: settings.accentColor,
        logoLetter: settings.logoLetter || "G",
        logoImageUrl: settings.logoImageUrl || "",
        latestSectionTitle: settings.latestSectionTitle || "Latest Stories",
        heroTagline: settings.heroTagline || "",
      });
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, logoLetter: form.logoLetter.charAt(0).toUpperCase() || "G" };
      const res = await authFetch("/site-settings", { method: "PUT", body: JSON.stringify(payload) });
      if (res.ok) {
        refresh();
        toast({ title: "Website updated!", description: "Changes are live across the site." });
      } else {
        toast({ title: "Could not save settings", variant: "destructive" });
      }
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    setSaving(false);
  };

  const logoPreviewLetter = (form.logoLetter || "G").charAt(0).toUpperCase();

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-1">Website Editor</h2>
        <p className="text-sm text-muted-foreground">Control every aspect of how The Grapevine looks and reads</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">

        {/* Brand & Logo */}
        <SectionCard title="Brand & Logo" description="Your magazine's visual identity" icon={Palette}>
          <div className="space-y-5">
            {/* Logo Preview */}
            <div className="flex items-center gap-4 p-4 rounded-xl"
              style={{ background: "rgba(0,0,0,0.03)", border: "1px solid rgba(0,0,0,0.06)" }}>
              <div className="w-12 h-12 rounded-[14px] text-white flex items-center justify-center font-black text-xl shadow-md overflow-hidden flex-shrink-0"
                style={{ backgroundColor: form.accentColor }}>
                {form.logoImageUrl ? (
                  <img src={form.logoImageUrl} alt="logo preview" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                ) : logoPreviewLetter}
              </div>
              <div>
                <p className="font-bold text-lg leading-tight">{form.siteName || "The Grapevine"}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Live preview of your navbar logo</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Magazine Name</Label>
                <Input value={form.siteName} onChange={e => setForm({ ...form, siteName: e.target.value })}
                  className="glass-input" placeholder="The Grapevine" />
              </div>
              <div className="space-y-2">
                <Label>Logo Letter <span className="text-xs text-muted-foreground">(shown in badge)</span></Label>
                <Input value={form.logoLetter} maxLength={2}
                  onChange={e => setForm({ ...form, logoLetter: e.target.value.toUpperCase() })}
                  className="glass-input font-bold text-center text-lg tracking-widest" placeholder="G" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Logo Image URL <span className="text-xs text-muted-foreground">(optional — overrides letter)</span></Label>
              <Input value={form.logoImageUrl}
                onChange={e => setForm({ ...form, logoImageUrl: e.target.value })}
                className="glass-input" placeholder="https://example.com/logo.png" />
              <p className="text-xs text-muted-foreground">Paste a direct image URL (e.g. a school crest). Leave blank to use the letter badge above.</p>
            </div>

            <div className="space-y-2">
              <Label>Accent Colour <span className="text-xs text-muted-foreground">(buttons, pills, highlights)</span></Label>
              <div className="flex gap-3 items-center">
                <input type="color" value={form.accentColor}
                  onChange={e => setForm({ ...form, accentColor: e.target.value })}
                  className="w-12 h-10 rounded-lg border border-border/40 cursor-pointer p-0.5 bg-transparent flex-shrink-0" />
                <Input value={form.accentColor}
                  onChange={e => setForm({ ...form, accentColor: e.target.value })}
                  className="glass-input font-mono flex-1" placeholder="#e11d48" />
                <div className="w-10 h-10 rounded-xl border border-border/30 flex-shrink-0 shadow-sm"
                  style={{ backgroundColor: form.accentColor }} />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* School Identity */}
        <SectionCard title="School Identity" description="Text shown in the footer and about sections" icon={BookOpen}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tagline</Label>
              <Input value={form.tagline}
                onChange={e => setForm({ ...form, tagline: e.target.value })}
                className="glass-input" placeholder="The official school magazine" />
            </div>
            <div className="space-y-2">
              <Label>School Name</Label>
              <Input value={form.schoolName}
                onChange={e => setForm({ ...form, schoolName: e.target.value })}
                className="glass-input" placeholder="Colchester Royal Grammar School" />
            </div>
            <div className="space-y-2">
              <Label>About Text <span className="text-xs text-muted-foreground">(footer)</span></Label>
              <Textarea value={form.aboutText}
                onChange={e => setForm({ ...form, aboutText: e.target.value })}
                className="glass-input resize-none" rows={3}
                placeholder="Written, edited, and published by the students, for the students." />
            </div>
          </div>
        </SectionCard>

        {/* Homepage */}
        <SectionCard title="Homepage" description="Customise text shown on the homepage" icon={Navigation}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Latest Articles Section Title</Label>
              <Input value={form.latestSectionTitle}
                onChange={e => setForm({ ...form, latestSectionTitle: e.target.value })}
                className="glass-input" placeholder="Latest Stories" />
              <p className="text-xs text-muted-foreground">Shown above the article grid on the homepage</p>
            </div>
            <div className="space-y-2">
              <Label>Hero Tagline <span className="text-xs text-muted-foreground">(optional)</span></Label>
              <Input value={form.heroTagline}
                onChange={e => setForm({ ...form, heroTagline: e.target.value })}
                className="glass-input" placeholder="e.g. Read the latest from CRGS students" />
              <p className="text-xs text-muted-foreground">A short strip shown above the featured article if set</p>
            </div>
          </div>
        </SectionCard>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={saving} size="lg" className="px-10 shadow-lg">
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save All Changes
          </Button>
        </div>
      </form>
    </div>
  );
}

function AccountTab() {
  const { user } = useAuth();
  const authFetch = useAuthFetch();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", currentPassword: "", newPassword: "", confirmPassword: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setForm(f => ({ ...f, name: (user as any).name || "", email: user.email }));
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      toast({ title: "Passwords don't match", variant: "destructive" }); return;
    }
    if (form.newPassword && form.newPassword.length < 6) {
      toast({ title: "New password must be at least 6 characters", variant: "destructive" }); return;
    }
    setSaving(true);
    try {
      const payload: Record<string, string> = {};
      if (form.name !== ((user as any).name || "")) payload.name = form.name;
      if (form.email !== user?.email) payload.email = form.email;
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const res = await authFetch("/auth/me", { method: "PATCH", body: JSON.stringify(payload) });
      if (res.ok) {
        toast({ title: "Account updated!", description: "Your changes have been saved." });
        setForm(f => ({ ...f, currentPassword: "", newPassword: "", confirmPassword: "" }));
      } else {
        const err = await res.json().catch(() => ({}));
        toast({ title: "Error", description: err.error || "Could not update account", variant: "destructive" });
      }
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    setSaving(false);
  };

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-1">My Account</h2>
        <p className="text-sm text-muted-foreground">Update your name, email, and password</p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-6 pb-5 border-b border-black/8">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
            {(((user as any).name || user?.email || "?").charAt(0).toUpperCase())}
          </div>
          <div>
            <p className="font-semibold">{(user as any).name || user?.email}</p>
            <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label>Display Name</Label>
            <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="glass-input" placeholder="Your full name" />
          </div>
          <div className="space-y-2">
            <Label>Email Address</Label>
            <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="glass-input" />
          </div>

          <div className="pt-2 border-t border-black/8">
            <p className="text-sm font-medium mb-3">Change Password</p>
            <div className="space-y-3">
              <Input type="password" placeholder="Current password" value={form.currentPassword}
                onChange={e => setForm({ ...form, currentPassword: e.target.value })}
                className="glass-input" autoComplete="current-password" />
              <Input type="password" placeholder="New password (min. 6 characters)" value={form.newPassword}
                onChange={e => setForm({ ...form, newPassword: e.target.value })}
                className="glass-input" autoComplete="new-password" />
              <Input type="password" placeholder="Confirm new password" value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                className="glass-input" autoComplete="new-password" />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={saving} className="px-8">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
