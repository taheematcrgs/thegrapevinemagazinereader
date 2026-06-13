import { useGetArticle } from "@workspace/api-client-react";
import { getGetArticleQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function Article() {
  const { id } = useParams();
  const articleId = Number(id);
  
  const { data: article, isLoading, error } = useGetArticle(articleId, {
    query: {
      enabled: !!articleId && !isNaN(articleId),
      queryKey: getGetArticleQueryKey(articleId)
    }
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <Skeleton className="h-12 w-3/4" />
        <div className="flex gap-4">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="h-[400px] w-full" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Article Not Found</h1>
        <p className="text-muted-foreground mb-8">This article might have been moved or deleted.</p>
        <Link href="/" className="text-primary hover:underline">Return Home</Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-4 py-12 lg:py-16">
      <header className="mb-10 text-center space-y-6">
        <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
          <Badge variant="secondary" className="hover:bg-secondary">
            {article.categoryName}
          </Badge>
          <span>•</span>
          <time dateTime={article.publishedAt}>
            {format(new Date(article.publishedAt), 'MMMM d, yyyy')}
          </time>
          {article.readingTime && (
            <>
              <span>•</span>
              <span>{article.readingTime} min read</span>
            </>
          )}
        </div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground font-serif leading-tight">
          {article.title}
        </h1>
        
        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {article.excerpt}
        </p>

        <div className="pt-4 flex items-center justify-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            {article.author.charAt(0).toUpperCase()}
          </div>
          <div className="text-left">
            <div className="font-medium text-foreground">{article.author}</div>
            <div className="text-sm text-muted-foreground">Staff Writer</div>
          </div>
        </div>
      </header>

      {article.coverImage && (
        <figure className="mb-12 rounded-xl overflow-hidden shadow-md">
          <AspectRatio ratio={16 / 9}>
            <img 
              src={article.coverImage} 
              alt={article.title}
              className="object-cover w-full h-full"
            />
          </AspectRatio>
        </figure>
      )}

      <div className="prose prose-lg dark:prose-invert prose-headings:font-serif prose-a:text-primary hover:prose-a:text-primary/80 max-w-none">
        {/* Note: In a real app this would use a markdown parser. 
            For this UI, we'll split by newlines for basic formatting if no HTML is present. */}
        {article.content.includes('<') ? (
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
        ) : (
          article.content.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))
        )}
      </div>
      
      <footer className="mt-16 pt-8 border-t border-border flex justify-between items-center">
        <Link href={`/categories/${article.categoryId}`} className="text-primary hover:underline font-medium">
          More in {article.categoryName}
        </Link>
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          Back to Home
        </Link>
      </footer>
    </article>
  );
}
