import { useListArticles } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "./Home";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search as SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Search() {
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
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl mx-auto mb-12 text-center"
      >
        <h1 className="text-4xl font-bold mb-6">Search The Grapevine</h1>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for articles, authors, or topics..."
              className="h-12 pl-10 text-base glass-input rounded-xl"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button type="submit" className="h-12 px-6 rounded-xl">Search</Button>
        </form>
      </motion.div>

      {activeQuery && (
        <div>
          <div className="mb-8 pb-4 border-b border-black/8">
            <p className="text-muted-foreground">
              Results for <span className="font-semibold text-foreground">"{activeQuery}"</span>
            </p>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map(i => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}
            </div>
          ) : articles && articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map(article => <ArticleCard key={article.id} article={article} />)}
            </div>
          ) : (
            <div className="text-center py-20 glass-card rounded-2xl">
              <SearchIcon className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No results found</h3>
              <p className="text-muted-foreground">Try adjusting your search terms or browse our Issues.</p>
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
