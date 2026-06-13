import { useGetFeaturedArticles, useGetLatestArticles, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Clock, ArrowRight } from "lucide-react";

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

export default function Home() {
  const { data: featuredArticles, isLoading: isLoadingFeatured } = useGetFeaturedArticles();
  const { data: latestArticles, isLoading: isLoadingLatest } = useGetLatestArticles({ limit: 7 });
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  const heroArticle = featuredArticles?.[0] || latestArticles?.[0];
  const gridArticles = latestArticles?.filter(a => a.id !== heroArticle?.id).slice(0, 6) || [];

  return (
    <div className="relative">
      {/* Ambient background blobs */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      <div className="relative z-10 space-y-16 py-8">
        {/* Issues banner */}
        <section className="container mx-auto px-4">
          {isLoadingCategories ? (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-9 w-28 flex-shrink-0 rounded-full shimmer" />)}
            </div>
          ) : (
            <motion.div
              variants={stagger}
              initial="initial"
              animate="animate"
              className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar"
            >
              {categories?.map(category => (
                <motion.div key={category.id} variants={fadeUp}>
                  <Link href={`/categories/${category.slug}`}>
                    <motion.div
                      whileHover={{ scale: 1.04, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      className="flex-shrink-0 glass-card px-4 py-2 rounded-full text-sm font-medium cursor-pointer hover:border-primary/30 transition-colors"
                      style={{ borderLeft: `3px solid ${category.color}` }}
                    >
                      {category.name}
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
              <motion.div variants={fadeUp}>
                <Link href="/categories">
                  <motion.div
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="flex-shrink-0 glass-card px-4 py-2 rounded-full text-sm font-medium cursor-pointer text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
                  >
                    All Issues <ArrowRight className="w-3.5 h-3.5" />
                  </motion.div>
                </Link>
              </motion.div>
            </motion.div>
          )}
        </section>

        {/* Hero */}
        <section className="container mx-auto px-4">
          {isLoadingFeatured || isLoadingLatest ? (
            <Skeleton className="h-[62vh] w-full rounded-2xl shimmer" />
          ) : heroArticle ? (
            <Link href={`/articles/${heroArticle.id}`} className="group block">
              <motion.div
                whileHover={{ scale: 1.005 }}
                transition={{ type: "spring", stiffness: 200, damping: 30 }}
                className="relative h-[62vh] w-full rounded-2xl overflow-hidden bg-muted shadow-2xl"
              >
                {heroArticle.coverImage ? (
                  <img
                    src={heroArticle.coverImage}
                    alt={heroArticle.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-primary/10 to-transparent" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                {/* Glassmorphism content panel */}
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                  <div className="glass-card rounded-xl md:rounded-2xl p-6 md:p-8 max-w-3xl"
                    style={{ background: "rgba(0,0,0,0.4)", borderColor: "rgba(255,255,255,0.15)" }}>
                    <Badge className="bg-primary/90 hover:bg-primary text-primary-foreground border-none mb-3 backdrop-blur-sm">
                      Featured
                    </Badge>
                    <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold font-serif text-white leading-tight mb-3">
                      {heroArticle.title}
                    </h1>
                    <p className="text-gray-200 text-sm md:text-base line-clamp-2 mb-4">
                      {heroArticle.excerpt}
                    </p>
                    <div className="flex items-center gap-3 text-sm text-gray-300">
                      <span className="font-semibold text-white">{heroArticle.author}</span>
                      <span>·</span>
                      <time>{format(new Date(heroArticle.publishedAt), 'MMM d, yyyy')}</time>
                      {heroArticle.readingTime && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{heroArticle.readingTime} min</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          ) : null}
        </section>

        {/* Latest stories */}
        <section className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="flex items-center gap-4 mb-8"
          >
            <h2 className="text-3xl font-bold font-serif">Latest Stories</h2>
            <div className="flex-grow h-px bg-border" />
          </motion.div>

          {isLoadingLatest ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/3] w-full rounded-xl shimmer" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              variants={stagger}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {gridArticles.map(article => (
                <motion.div key={article.id} variants={fadeUp} className="article-card">
                  <ArticleCard article={article} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      </div>
    </div>
  );
}

export function ArticleCard({ article }: { article: any }) {
  return (
    <Link href={`/articles/${article.id}`} className="group flex flex-col gap-0 h-full" data-testid={`card-article-${article.id}`}>
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-muted mb-4">
        {article.coverImage ? (
          <img
            src={article.coverImage}
            alt={article.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-secondary/40 flex items-center justify-center">
            <span className="text-3xl font-serif text-primary/20 font-bold">{article.title.charAt(0)}</span>
          </div>
        )}
        {/* Glassmorphism category badge */}
        <div className="absolute top-3 left-3">
          <span
            className="glass-card px-3 py-1 rounded-full text-xs font-semibold"
            style={{ borderLeft: `3px solid ${article.categoryColor || "#e11d48"}` }}
          >
            {article.categoryName}
          </span>
        </div>
      </div>

      <div className="flex flex-col flex-grow space-y-2">
        <h3 className="text-lg font-bold font-serif leading-snug group-hover:text-primary transition-colors duration-200 line-clamp-2">
          {article.title}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-2 flex-grow leading-relaxed">
          {article.excerpt}
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
          <span className="font-semibold text-foreground">{article.author}</span>
          <span>·</span>
          <time>{format(new Date(article.publishedAt), 'MMM d, yyyy')}</time>
          {article.readingTime && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{article.readingTime} min</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
