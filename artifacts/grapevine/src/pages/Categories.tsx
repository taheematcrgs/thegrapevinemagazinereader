import { useListCategories, useListArticles } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Categories() {
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { data: articles, isLoading: isLoadingArticles } = useListArticles();

  if (isLoadingCategories || isLoadingArticles) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      </div>
    );
  }

  const getArticleCount = (categoryId: number) => {
    return articles?.filter(a => a.categoryId === categoryId).length || 0;
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <header className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-serif mb-4 tracking-tight">Sections</h1>
        <p className="text-xl text-muted-foreground">Browse all topics from The Grapevine.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories?.map(category => {
          const count = getArticleCount(category.id);
          return (
            <Link key={category.id} href={`/categories/${category.slug}`} className="group block">
              <div className="p-8 rounded-2xl border bg-card hover:bg-secondary/20 transition-all duration-300 relative overflow-hidden flex flex-col h-full justify-between">
                <div 
                  className="absolute top-0 left-0 w-2 h-full transition-all duration-300 group-hover:w-full opacity-10 group-hover:opacity-5"
                  style={{ backgroundColor: category.color }}
                />
                <div className="relative z-10 flex items-center justify-between">
                  <h2 className="text-2xl font-bold font-serif group-hover:text-primary transition-colors">
                    {category.name}
                  </h2>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-primary-foreground font-semibold" style={{ backgroundColor: category.color }}>
                    {count}
                  </div>
                </div>
                <div className="relative z-10 mt-8 text-muted-foreground flex items-center group-hover:text-foreground transition-colors">
                  View articles <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
