import { useListArticles } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "./Home";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search as SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";

export default function Search() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";
  
  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);

  const { data: articles, isLoading } = useListArticles(
    { search: activeQuery },
    { query: { enabled: activeQuery.length > 0 } }
  );

  useEffect(() => {
    setActiveQuery(initialQuery);
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.history.pushState({}, '', `/search?q=${encodeURIComponent(query.trim())}`);
      setActiveQuery(query.trim());
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 min-h-[60vh]">
      <div className="max-w-2xl mx-auto mb-12 text-center">
        <h1 className="text-4xl font-bold font-serif mb-6">Search The Grapevine</h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input 
            type="search" 
            placeholder="Search for articles, authors, or topics..." 
            className="h-12 text-lg"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" className="h-12 px-6">
            <SearchIcon className="w-5 h-5 mr-2" /> Search
          </Button>
        </form>
      </div>

      {activeQuery && (
        <div>
          <div className="mb-8 border-b pb-4">
            <h2 className="text-xl text-muted-foreground">
              Results for <span className="font-semibold text-foreground">"{activeQuery}"</span>
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1,2,3].map(i => <Skeleton key={i} className="aspect-video w-full" />)}
            </div>
          ) : articles && articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map(article => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
              <SearchIcon className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-medium mb-2">No results found</h3>
              <p className="text-muted-foreground">Try adjusting your search terms or browse our categories.</p>
            </div>
          )}
        </div>
      )}
      
      {!activeQuery && (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">Enter a search term above to find articles.</p>
        </div>
      )}
    </div>
  );
}
