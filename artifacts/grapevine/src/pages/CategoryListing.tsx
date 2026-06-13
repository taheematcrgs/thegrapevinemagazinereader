import { useListArticles, useListCategories } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "./Home";

export default function CategoryListing() {
  const { slug } = useParams();
  
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const category = categories?.find(c => c.slug === slug);
  
  const { data: articles, isLoading: isLoadingArticles } = useListArticles({ 
    category: slug 
  });

  if (isLoadingCategories || isLoadingArticles) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-16 w-64 mx-auto mb-16" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3].map(i => <Skeleton key={i} className="aspect-video w-full" />)}
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Category Not Found</h1>
        <p className="text-muted-foreground">The section you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-16 text-center">
        <div 
          className="inline-block px-4 py-1 rounded-full text-white text-sm font-semibold mb-6 shadow-sm"
          style={{ backgroundColor: category.color }}
        >
          Section
        </div>
        <h1 className="text-4xl md:text-6xl font-bold font-serif tracking-tight mb-4">{category.name}</h1>
        <p className="text-xl text-muted-foreground">
          {articles?.length === 1 ? '1 article' : `${articles?.length || 0} articles`} in this section
        </p>
      </header>

      {articles && articles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed">
          <p className="text-lg text-muted-foreground">No articles published in this section yet.</p>
        </div>
      )}
    </div>
  );
}
