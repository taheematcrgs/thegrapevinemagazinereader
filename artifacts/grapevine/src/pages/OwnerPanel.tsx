import { useState, useEffect } from "react";
import { useAuth, useAuthFetch } from "@/lib/auth";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Crown, Trash2, Plus, Loader2, LogOut, ArrowLeft, Shield, User } from "lucide-react";
import { Link } from "wouter";

interface AdminUser {
  id: number;
  email: string;
  role: string;
}

export default function OwnerPanel() {
  const { user, logout } = useAuth();
  const authFetch = useAuthFetch();
  const [, setLocation] = useLocation();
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
      const res = await authFetch("/users", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast({ title: "Team member added!", description: `${formData.email} can now sign in.` });
        setFormData({ email: "", password: "", role: "admin" });
        await loadUsers();
      } else {
        const err = await res.json().catch(() => ({}));
        toast({ title: "Error", description: err.error || "Could not create user", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Network error", variant: "destructive" });
    }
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
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    }
    setDeletingId(null);
  };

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

  const admins = users.filter(u => u.role === "admin");
  const owners = users.filter(u => u.role === "owner");

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10"
      >
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Crown className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">Owner Panel</h1>
          </div>
          <p className="text-muted-foreground ml-12">Manage the editorial team</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin">
            <Button variant="outline" className="glass-card">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Editor's Desk
            </Button>
          </Link>
          <Button variant="outline" onClick={async () => { await logout(); setLocation("/"); }}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign out
          </Button>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Current team */}
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold mb-1">Editorial Team</h2>
            <p className="text-sm text-muted-foreground">People who can access the Editor's Desk</p>
          </div>

          {isLoading ? (
            <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}</div>
          ) : (
            <AnimatePresence>
              <div className="space-y-2">
                {/* Owners */}
                {owners.map((u, i) => (
                  <motion.div
                    key={u.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass-card rounded-xl p-4 flex items-center gap-3"
                    data-testid={`row-user-${u.id}`}
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Crown className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="font-medium text-sm truncate">{u.email}</p>
                      <p className="text-xs text-primary font-medium">Owner</p>
                    </div>
                  </motion.div>
                ))}

                {/* Admins */}
                {admins.map((u, i) => (
                  <motion.div
                    key={u.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass-card rounded-xl p-4 flex items-center gap-3"
                    data-testid={`row-user-${u.id}`}
                  >
                    <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                      <Shield className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="font-medium text-sm truncate">{u.email}</p>
                      <p className="text-xs text-muted-foreground capitalize">{u.role}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(u.id, u.email)}
                      disabled={deletingId === u.id}
                    >
                      {deletingId === u.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </Button>
                  </motion.div>
                ))}

                {admins.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <User className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No editors added yet
                  </div>
                )}
              </div>
            </AnimatePresence>
          )}
        </div>

        {/* Add editor */}
        <div>
          <h2 className="text-xl font-semibold mb-1">Add Team Member</h2>
          <p className="text-sm text-muted-foreground mb-5">Give someone access to edit the magazine</p>

          <div className="glass-card rounded-2xl p-6">
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="glass-input"
                  placeholder="editor@crgs.co.uk"
                  data-testid="input-admin-email"
                />
              </div>
              <div className="space-y-2">
                <Label>Temporary Password</Label>
                <Input
                  type="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  className="glass-input"
                  placeholder="At least 6 characters"
                  data-testid="input-admin-password"
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={formData.role} onValueChange={v => setFormData({ ...formData, role: v })}>
                  <SelectTrigger className="glass-input">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin — can edit articles & issues</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={isCreating} className="w-full" data-testid="button-add-admin">
                {isCreating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                Add to Team
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
