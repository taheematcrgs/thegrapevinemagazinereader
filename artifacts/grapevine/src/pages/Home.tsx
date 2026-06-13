import { useGetFeaturedArticles, useGetLatestArticles, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { data: featuredArticles, isLoading: isLoadingFeatured } = useGetFeaturedArticles();
  const { data: latestArticles, isLoading: isLoadingLatest } = useGetLatestArticles({ limit: 6 });
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  const heroArticle = featuredArticles?.[0] || latestArticles?.[0];

  return (
    <div className="space-y-16 py-8">
      {/* Categories Banner */}
      <section className="container mx-auto px-4">
        {isLoadingCategories ? (
          <div className="flex gap-4 overflow-x-auto pb-4"><Skeleton className="h-8 w-24 flex-shrink-0" /><Skeleton className="h-8 w-32 flex-shrink-0" /></div>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-4 hide-scrollbar">
            {categories?.map(category => (
              <Link key={category.id} href={`/categories/${category.slug}`} className="flex-shrink-0">
                <Badge variant="outline" className="text-sm px-4 py-1.5 hover:bg-secondary transition-colors" style={{ borderLeft: `4px solid ${category.color}` }}>
                  {category.name}
                </Badge>
              </Link>
            ))}
            <Link href="/categories" className="flex-shrink-0">
              <Badge variant="secondary" className="text-sm px-4 py-1.5 hover:bg-secondary/80 transition-colors">
                All Categories
              </Badge>
            </Link>
          </div>
        )}
      </section>

      {/* Hero Section */}
      <section className="container mx-auto px-4">
        {isLoadingFeatured || isLoadingLatest ? (
          <Skeleton className="h-[60vh] w-full rounded-2xl" />
        ) : heroArticle ? (
          <Link href={`/articles/${heroArticle.id}`} className="group block">
            <div className="relative h-[60vh] w-full rounded-2xl overflow-hidden bg-muted">
              {heroArticle.coverImage ? (
                <img src={heroArticle.coverImage} alt={heroArticle.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                  <span className="text-4xl font-serif text-primary/40">The Grapevine</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-8 md:p-12">
                <div className="max-w-3xl space-y-4">
                  <Badge className="bg-primary hover:bg-primary/90 text-primary-foreground border-none">Featured</Badge>
                  <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold font-serif text-white leading-tight">
                    {heroArticle.title}
                  </h1>
                  <p className="text-lg text-gray-200 line-clamp-2 md:line-clamp-3">
                    {heroArticle.excerpt}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-300 pt-2">
                    <span className="font-medium text-white">{heroArticle.author}</span>
                    <span>•</span>
                    <time>{format(new Date(heroArticle.publishedAt), 'MMM d, yyyy')}</time>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ) : null}
      </section>

      {/* Latest Articles */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8 border-b pb-4">
          <h2 className="text-3xl font-bold font-serif">Latest Stories</h2>
        </div>
        
        {isLoadingLatest ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {latestArticles?.filter(a => a.id !== heroArticle?.id).map(article => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function ArticleCard({ article }: { article: any }) {
  return (
    <Link href={`/articles/${article.id}`} className="group flex flex-col gap-4 h-full">
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-muted">
        {article.coverImage ? (
          <img src={article.coverImage} alt={article.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 bg-secondary flex items-center justify-center">
            <span className="text-xl font-serif text-muted-foreground/50">Article</span>
          </div>
        )}
        <div className="absolute top-4 left-4">
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm border-none shadow-sm">
            {article.categoryName}
          </Badge>
        </div>
      </div>
      <div className="flex flex-col flex-grow space-y-2">
        <h3 className="text-xl font-bold font-serif leading-snug group-hover:text-primary transition-colors line-clamp-2">
          {article.title}
        </h3>
        <p className="text-muted-foreground line-clamp-2 flex-grow">
          {article.excerpt}
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
          <span className="font-medium text-foreground">{article.author}</span>
          <span>•</span>
          <time>{format(new Date(article.publishedAt), 'MMM d, yyyy')}</time>
        </div>
      </div>
    </Link>
  );
}
