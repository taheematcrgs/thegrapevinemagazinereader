import { useListArticles, useListCategories, useCreateArticle, useUpdateArticle, useDeleteArticle, useCreateCategory, getListArticlesQueryKey, getListCategoriesQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Plus, Edit2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Admin() {
  const [activeTab, setActiveTab] = useState<"articles" | "categories">("articles");
  
  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Editor's Desk</h1>
        <p className="text-muted-foreground text-lg">Manage The Grapevine's content</p>
      </div>

      <div className="flex gap-4 mb-8">
        <Button 
          variant={activeTab === "articles" ? "default" : "outline"}
          onClick={() => setActiveTab("articles")}
        >
          Articles
        </Button>
        <Button 
          variant={activeTab === "categories" ? "default" : "outline"}
          onClick={() => setActiveTab("categories")}
        >
          Categories
        </Button>
      </div>

      {activeTab === "articles" ? <AdminArticles /> : <AdminCategories />}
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

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /></div>;
  }

  if (editingId) {
    const article = editingId === "new" ? null : articles?.find(a => a.id === editingId);
    return <ArticleForm article={article} onCancel={() => setEditingId(null)} categories={categories || []} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Published Articles</h2>
        <Button onClick={() => setEditingId("new")}><Plus className="w-4 h-4 mr-2" /> New Article</Button>
      </div>
      
      <div className="grid gap-4">
        {articles?.map(article => (
          <Card key={article.id}>
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="font-semibold text-lg">{article.title}</h3>
                <p className="text-muted-foreground text-sm">By {article.author} • {article.categoryName}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditingId(article.id)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="destructive" size="sm" onClick={() => {
                  if (confirm("Are you sure?")) {
                    deleteArticle.mutate({ id: article.id }, {
                      onSuccess: () => {
                        queryClient.invalidateQueries({ queryKey: getListArticlesQueryKey() });
                        toast({ title: "Article deleted" });
                      }
                    });
                  }
                }}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {articles?.length === 0 && <p className="text-muted-foreground py-8 text-center">No articles found.</p>}
      </div>
    </div>
  );
}

function ArticleForm({ article, onCancel, categories }: { article: any, onCancel: () => void, categories: any[] }) {
  const [formData, setFormData] = useState({
    title: article?.title || "",
    excerpt: article?.excerpt || "",
    content: article?.content || "",
    author: article?.author || "",
    categoryId: article?.categoryId || "",
    coverImage: article?.coverImage || "",
    featured: article?.featured || false
  });
  
  const create = useCreateArticle();
  const update = useUpdateArticle();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isPending = create.isPending || update.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.categoryId) return toast({ title: "Please select a category", variant: "destructive" });
    
    const payload = {
      ...formData,
      categoryId: Number(formData.categoryId)
    };

    const onSuccess = () => {
      queryClient.invalidateQueries({ queryKey: getListArticlesQueryKey() });
      toast({ title: article ? "Article updated" : "Article created" });
      onCancel();
    };

    if (article) {
      update.mutate({ id: article.id, data: payload }, { onSuccess });
    } else {
      create.mutate({ data: payload }, { onSuccess });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{article ? "Edit Article" : "New Article"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Author</Label>
              <Input required value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={String(formData.categoryId)} onValueChange={v => setFormData({...formData, categoryId: v})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cover Image URL (Optional)</Label>
              <Input value={formData.coverImage} onChange={e => setFormData({...formData, coverImage: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Excerpt</Label>
            <Textarea required value={formData.excerpt} onChange={e => setFormData({...formData, excerpt: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Content (Markdown/Text)</Label>
            <Textarea required className="min-h-[300px]" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} />
          </div>
          <div className="flex items-center space-x-2">
            <Switch checked={formData.featured} onCheckedChange={c => setFormData({...formData, featured: c})} />
            <Label>Featured Article</Label>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Article
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function AdminCategories() {
  const { data: categories, isLoading } = useListCategories();
  const create = useCreateCategory();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({ name: "", slug: "", color: "#e11d48" });

  if (isLoading) return <Skeleton className="h-40 w-full" />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ data: formData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        setFormData({ name: "", slug: "", color: "#e11d48" });
        toast({ title: "Category created" });
      }
    });
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Categories</h2>
        <div className="grid gap-2">
          {categories?.map(c => (
            <Card key={c.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="font-medium">{c.name}</span>
                  <span className="text-sm text-muted-foreground">/{c.slug}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>New Category</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')})} />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Color (Hex)</Label>
              <div className="flex gap-2">
                <Input type="color" className="w-16 h-10 p-1" value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} />
                <Input required value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} />
              </div>
            </div>
            <Button type="submit" disabled={create.isPending} className="w-full">
              {create.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Category
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
