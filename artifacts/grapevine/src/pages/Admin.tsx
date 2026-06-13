import { useState, useEffect } from "react";
import { useAuth, useAuthFetch } from "@/lib/auth";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  useListArticles, useListCategories, useCreateArticle, useUpdateArticle,
  useDeleteArticle, useCreateCategory, useDeleteCategory,
  getListArticlesQueryKey, getListCategoriesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Plus, Edit2, Trash2, LogOut, ArrowLeft, Crown, UserCog } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RichEditor } from "@/components/RichEditor";
import { Link } from "wouter";

const tabVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export default function Admin() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"articles" | "categories" | "account">("articles");

  const handleLogout = async () => { await logout(); setLocation("/"); };

  const tabs = [
    { id: "articles" as const, label: "Articles" },
    { id: "categories" as const, label: "Issues" },
    { id: "account" as const, label: "My Account" },
  ];

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Editor's Desk</h1>
          <p className="text-sm text-muted-foreground">Signed in as <span className="text-foreground font-medium">{user?.email}</span></p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {user?.role === "owner" && (
            <Link href="/owner">
              <Button variant="outline" size="sm" className="glass-card border-primary/20">
                <Crown className="w-4 h-4 mr-2 text-primary" /> Owner Panel
              </Button>
            </Link>
          )}
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" /> Sign out
          </Button>
        </div>
      </motion.div>

      {/* Tabs — scrollable on mobile */}
      <div className="overflow-x-auto pb-1 mb-8">
        <div className="flex gap-1 p-1 rounded-2xl w-fit min-w-max"
          style={{
            background: "rgba(255,255,255,0.22)",
            backdropFilter: "blur(40px) saturate(1.8)",
            WebkitBackdropFilter: "blur(40px) saturate(1.8)",
            border: "1px solid rgba(255,255,255,0.45)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)",
          }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab} variants={tabVariants} initial="hidden" animate="visible" exit="exit">
          {activeTab === "articles" && <AdminArticles />}
          {activeTab === "categories" && <AdminCategories />}
          {activeTab === "account" && <AdminAccountSettings />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function AdminAccountSettings() {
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
      if (form.newPassword) { payload.currentPassword = form.currentPassword; payload.newPassword = form.newPassword; }
      const res = await authFetch("/auth/me", { method: "PATCH", body: JSON.stringify(payload) });
      if (res.ok) {
        toast({ title: "Account updated!" });
        setForm(f => ({ ...f, currentPassword: "", newPassword: "", confirmPassword: "" }));
      } else {
        const err = await res.json().catch(() => ({}));
        toast({ title: "Error", description: err.error || "Could not update", variant: "destructive" });
      }
    } catch { toast({ title: "Network error", variant: "destructive" }); }
    setSaving(false);
  };

  return (
    <div className="max-w-lg">
      <h2 className="text-xl font-semibold mb-5">My Account</h2>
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
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="glass-input" />
          </div>
          <div className="pt-2 border-t border-black/8">
            <p className="text-sm font-medium mb-3">Change Password</p>
            <div className="space-y-3">
              <Input type="password" placeholder="Current password" value={form.currentPassword}
                onChange={e => setForm({ ...form, currentPassword: e.target.value })} className="glass-input" />
              <Input type="password" placeholder="New password (min. 6 characters)" value={form.newPassword}
                onChange={e => setForm({ ...form, newPassword: e.target.value })} className="glass-input" />
              <Input type="password" placeholder="Confirm new password" value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })} className="glass-input" />
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={saving} className="px-8">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AdminArticles() {
  const { data: articles, isLoading } = useListArticles();
  const { data: categories } = useListCategories();
  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const deleteArticle = useDeleteArticle();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  if (isLoading) return <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>;

  if (editingId) {
    const article = editingId === "new" ? null : articles?.find(a => a.id === editingId);
    return (
      <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
        <button onClick={() => setEditingId(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to articles
        </button>
        <ArticleForm article={article} onCancel={() => setEditingId(null)} categories={categories || []} />
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h2 className="text-xl font-semibold">Published Articles</h2>
        <Button onClick={() => setEditingId("new")} className="shadow-sm">
          <Plus className="w-4 h-4 mr-2" /> New Article
        </Button>
      </div>
      <div className="grid gap-3">
        <AnimatePresence>
          {articles?.map((article, i) => (
            <motion.div key={article.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }} transition={{ delay: i * 0.04, duration: 0.25 }}>
              <div className="glass-card rounded-xl p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 hover:border-primary/20 transition-all duration-200">
                <div className="min-w-0">
                  <h3 className="font-semibold text-base leading-snug line-clamp-1">{article.title}</h3>
                  <p className="text-muted-foreground text-sm mt-0.5">
                    By {article.author} ·{" "}
                    <span className="font-medium" style={{ color: categories?.find(c => c.id === article.categoryId)?.color }}>
                      {article.categoryName}
                    </span>
                    {article.featured && <span className="ml-2 text-primary font-medium">· Featured</span>}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="outline" size="sm" onClick={() => setEditingId(article.id)} className="glass-card">
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => {
                    if (confirm("Delete this article?")) {
                      deleteArticle.mutate({ id: article.id }, {
                        onSuccess: () => {
                          queryClient.invalidateQueries({ queryKey: getListArticlesQueryKey() });
                          toast({ title: "Article deleted" });
                        }
                      });
                    }
                  }}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {articles?.length === 0 && (
          <p className="text-muted-foreground py-12 text-center">No articles yet. Create your first one!</p>
        )}
      </div>
    </div>
  );
}

function ArticleForm({ article, onCancel, categories }: { article: any; onCancel: () => void; categories: any[] }) {
  const [formData, setFormData] = useState({
    title: article?.title || "",
    excerpt: article?.excerpt || "",
    content: article?.content || "",
    author: article?.author || "",
    categoryId: article?.categoryId ? String(article.categoryId) : "",
    coverImage: article?.coverImage || "",
    featured: article?.featured || false,
  });
  const create = useCreateArticle();
  const update = useUpdateArticle();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isPending = create.isPending || update.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.categoryId) return toast({ title: "Please select an issue", variant: "destructive" });
    const payload = { ...formData, categoryId: Number(formData.categoryId) };
    const onSuccess = () => {
      queryClient.invalidateQueries({ queryKey: getListArticlesQueryKey() });
      toast({ title: article ? "Article updated!" : "Article published!" });
      onCancel();
    };
    if (article) update.mutate({ id: article.id, data: payload }, { onSuccess });
    else create.mutate({ data: payload }, { onSuccess });
  };

  return (
    <div className="glass-card rounded-2xl p-5 md:p-8">
      <h2 className="text-2xl font-bold mb-6">{article ? "Edit Article" : "New Article"}</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="glass-input" placeholder="Article headline..." />
          </div>
          <div className="space-y-2">
            <Label>Author</Label>
            <Input required value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} className="glass-input" placeholder="Writer's name..." />
          </div>
          <div className="space-y-2">
            <Label>Issue / Category</Label>
            <Select value={formData.categoryId} onValueChange={v => setFormData({ ...formData, categoryId: v })}>
              <SelectTrigger className="glass-input"><SelectValue placeholder="Select an issue" /></SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Cover Image URL <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Input value={formData.coverImage} onChange={e => setFormData({ ...formData, coverImage: e.target.value })} className="glass-input" placeholder="https://..." />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Excerpt <span className="text-muted-foreground text-xs">(shown on cards)</span></Label>
          <Input required value={formData.excerpt} onChange={e => setFormData({ ...formData, excerpt: e.target.value })} className="glass-input" placeholder="A short summary..." />
        </div>
        <div className="space-y-2">
          <Label>Content</Label>
          <RichEditor value={formData.content} onChange={html => setFormData({ ...formData, content: html })} />
        </div>
        <div className="flex items-center gap-3 p-4 glass-card rounded-xl">
          <Switch checked={formData.featured} onCheckedChange={c => setFormData({ ...formData, featured: c })} id="featured" />
          <div>
            <Label htmlFor="featured" className="cursor-pointer">Featured Article</Label>
            <p className="text-xs text-muted-foreground mt-0.5">Featured articles appear in the hero section on the homepage</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onCancel} className="glass-card">Cancel</Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {article ? "Save Changes" : "Publish Article"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function AdminCategories() {
  const { data: categories, isLoading } = useListCategories();
  const create = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: "", slug: "", color: "#e11d48" });

  if (isLoading) return <Skeleton className="h-40 w-full rounded-xl" />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ data: formData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        setFormData({ name: "", slug: "", color: "#e11d48" });
        toast({ title: "Issue created!" });
      }
    });
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`Delete the issue "${name}"?\n\nAll articles in this issue must already be deleted or moved.`)) return;
    deleteCategory.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        toast({ title: `"${name}" deleted` });
      },
      onError: async (err: any) => {
        const msg = err?.response?.data?.error || "Could not delete issue. Make sure it has no articles.";
        toast({ title: "Cannot delete issue", description: msg, variant: "destructive" });
      },
    });
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Issues</h2>
        <div className="space-y-2">
          {categories?.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }} transition={{ delay: i * 0.05 }}
              className="glass-card rounded-xl p-4 flex items-center gap-3">
              <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
              <span className="font-medium flex-grow">{c.name}</span>
              <span className="text-sm text-muted-foreground">/{c.slug}</span>
              <Button
                variant="ghost" size="sm"
                className="flex-shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                onClick={() => handleDelete(c.id, c.name)}
                disabled={deleteCategory.isPending}
              >
                {deleteCategory.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              </Button>
            </motion.div>
          ))}
          {categories?.length === 0 && (
            <p className="text-muted-foreground text-sm py-6 text-center">No issues yet. Create your first one!</p>
          )}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-xl font-bold mb-5">New Issue</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Issue Name</Label>
            <Input required value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') })}
              className="glass-input" placeholder="e.g. Arts & Culture" />
          </div>
          <div className="space-y-2">
            <Label>Slug</Label>
            <Input required value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} className="glass-input" placeholder="arts-culture" />
          </div>
          <div className="space-y-2">
            <Label>Colour</Label>
            <div className="flex gap-2 items-center">
              <input type="color" className="w-12 h-10 rounded-lg border border-border cursor-pointer p-1" value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} />
              <Input value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} className="glass-input font-mono" />
            </div>
          </div>
          <Button type="submit" disabled={create.isPending} className="w-full">
            {create.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Create Issue
          </Button>
        </form>
      </div>
    </div>
  );
}
