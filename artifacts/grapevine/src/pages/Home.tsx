import { useGetFeaturedArticles, useGetLatestArticles, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Clock, ArrowRight } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings";

const stagger = { animate: { transition: { staggerChildren: 0.07 } } };
const fadeUp = {
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
};

export default function Home() {
  const { data: featuredArticles, isLoading: isLoadingFeatured } = useGetFeaturedArticles();
  const { data: latestArticles, isLoading: isLoadingLatest } = useGetLatestArticles({ limit: 7 });
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { settings } = useSiteSettings();

  const heroArticle = featuredArticles?.[0] || latestArticles?.[0];
  const gridArticles = latestArticles?.filter(a => a.id !== heroArticle?.id).slice(0, 6) || [];

  return (
    <div className="space-y-14 py-8">
      {/* Issues strip */}
      <section className="container mx-auto px-4">
        {isLoadingCategories ? (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10 w-28 flex-shrink-0 rounded-full" />)}
          </div>
        ) : (
          <motion.div variants={stagger} initial="initial" animate="animate"
            className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
            {categories?.map(cat => (
              <motion.div key={cat.id} variants={fadeUp}>
                <Link href={`/categories/${cat.slug}`}>
                  <motion.div
                    whileHover={{ scale: 1.06, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 450, damping: 20 }}
                    className="flex-shrink-0 glass-card px-4 py-2 rounded-full text-sm font-semibold cursor-pointer whitespace-nowrap"
                    style={{ borderLeft: `3px solid ${cat.color}` }}
                  >
                    {cat.name}
                  </motion.div>
                </Link>
              </motion.div>
            ))}
            <motion.div variants={fadeUp}>
              <Link href="/categories">
                <motion.div
                  whileHover={{ scale: 1.06, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 450, damping: 20 }}
                  className="flex-shrink-0 glass-card px-4 py-2 rounded-full text-sm font-semibold cursor-pointer text-muted-foreground hover:text-foreground flex items-center gap-1.5 whitespace-nowrap"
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
          <Skeleton className="h-[60vh] w-full rounded-3xl" />
        ) : heroArticle ? (
          <Link href={`/articles/${heroArticle.id}`} className="group block">
            <motion.div
              whileHover={{ scale: 1.007 }}
              transition={{ type: "spring", stiffness: 180, damping: 28 }}
              className="relative h-[60vh] w-full rounded-3xl overflow-hidden shadow-2xl"
              style={{ background: "linear-gradient(135deg, #1a0a10 0%, #0e0a1e 100%)" }}
            >
              {heroArticle.coverImage ? (
                <img src={heroArticle.coverImage} alt={heroArticle.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90" />
              ) : (
                <>
                  {/* Vivid colour field behind the hero */}
                  <div className="absolute inset-0"
                    style={{
                      background: "radial-gradient(ellipse 70% 80% at 75% 40%, rgba(100,60,240,0.55) 0%, transparent 65%), radial-gradient(ellipse 60% 60% at 20% 70%, rgba(230,50,90,0.45) 0%, transparent 60%), radial-gradient(ellipse 50% 50% at 50% 10%, rgba(240,120,40,0.30) 0%, transparent 55%)"
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-purple-700/20" />
                </>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

              {/* Liquid glass info panel at bottom */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.55 }}
                className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-auto md:max-w-2xl"
              >
                <div
                  className="rounded-2xl md:rounded-3xl p-5 md:p-7 overflow-hidden"
                  style={{
                    background: "rgba(0, 0, 0, 0.28)",
                    backdropFilter: "blur(48px) saturate(1.8) brightness(1.05)",
                    WebkitBackdropFilter: "blur(48px) saturate(1.8) brightness(1.05)",
                    border: "1px solid rgba(255,255,255,0.22)",
                    boxShadow: [
                      "inset 0 1.5px 0 0 rgba(255,255,255,0.30)",
                      "inset 0 0 0 1px rgba(255,255,255,0.06)",
                      "0 8px 48px rgba(0,0,0,0.30)",
                    ].join(", "),
                  }}
                >
                  <span className="inline-block text-xs font-bold uppercase tracking-widest text-primary bg-primary/20 border border-primary/35 px-3 py-1 rounded-full mb-3">
                    Featured
                  </span>
                  <h1 className="text-2xl md:text-4xl font-bold text-white leading-tight mb-2.5">
                    {heroArticle.title}
                  </h1>
                  <p className="text-white/75 text-sm md:text-base line-clamp-2 mb-4 leading-relaxed">
                    {heroArticle.excerpt}
                  </p>
                  <div className="flex items-center gap-3 text-sm text-white/60">
                    <span className="font-semibold text-white/90">{heroArticle.author}</span>
                    <span>·</span>
                    <time>{format(new Date(heroArticle.publishedAt), 'MMM d, yyyy')}</time>
                    {heroArticle.readingTime && (
                      <><span>·</span><span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{heroArticle.readingTime} min</span></>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </Link>
        ) : null}
      </section>

      {/* Latest Stories grid — each card is a glass panel */}
      <section className="container mx-auto px-4 pb-10">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.4 }}
          className="flex items-center gap-4 mb-8">
          <h2 className="text-2xl font-bold whitespace-nowrap">{settings.latestSectionTitle || "Latest Stories"}</h2>
          <div className="flex-grow h-px bg-black/10" />
        </motion.div>

        {isLoadingLatest ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <motion.div variants={stagger} initial="initial" animate="animate"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {gridArticles.map(article => (
              <motion.div key={article.id} variants={fadeUp}>
                <ArticleCard article={article} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
}

export function ArticleCard({ article }: { article: any }) {
  return (
    <Link href={`/articles/${article.id}`} className="group block h-full">
      <motion.div
        whileHover={{ y: -5, scale: 1.015 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="h-full rounded-2xl overflow-hidden relative"
        style={{
          background: "rgba(255, 255, 255, 0.16)",
          backdropFilter: "blur(48px) saturate(2.0) brightness(1.06)",
          WebkitBackdropFilter: "blur(48px) saturate(2.0) brightness(1.06)",
          border: "1px solid rgba(255,255,255,0.50)",
          boxShadow: [
            "inset 0 1.5px 0 0 rgba(255,255,255,0.80)",
            "inset 0 0 0 1px rgba(255,255,255,0.10)",
            "0 4px 24px rgba(0,0,0,0.08)",
            "0 1px 4px rgba(0,0,0,0.05)",
          ].join(", "),
        }}
      >
        {/* Iridescent sheen */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.04) 40%, rgba(255,200,220,0.06) 65%, rgba(200,220,255,0.10) 100%)",
          }}
        />

        {/* Image / gradient placeholder */}
        <div className="relative aspect-[16/9] overflow-hidden">
          {article.coverImage ? (
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{
                background: `radial-gradient(ellipse 70% 80% at 60% 30%, ${article.categoryColor || "#e11d48"}40 0%, transparent 70%), linear-gradient(135deg, rgba(100,60,240,0.18) 0%, rgba(240,120,60,0.12) 100%)`,
              }}
            />
          )}
          {/* Category pill overlay */}
          <div className="absolute top-3 left-3 z-10">
            <motion.div
              whileHover={{ scale: 1.06 }}
              className="px-3 py-1 rounded-full text-xs font-bold"
              style={{
                background: "rgba(255,255,255,0.22)",
                backdropFilter: "blur(20px) saturate(1.8)",
                WebkitBackdropFilter: "blur(20px) saturate(1.8)",
                border: "1px solid rgba(255,255,255,0.55)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)",
                borderLeft: `3px solid ${article.categoryColor || "#e11d48"}`,
              }}
            >
              {article.categoryName}
            </motion.div>
          </div>
        </div>

        {/* Text content */}
        <div className="relative z-10 p-5 flex flex-col gap-2">
          <h3 className="text-base font-bold leading-snug group-hover:text-primary transition-colors duration-200 line-clamp-2">
            {article.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
            {article.excerpt}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
            <span className="font-semibold text-foreground/80">{article.author}</span>
            <span>·</span>
            <time>{format(new Date(article.publishedAt), 'MMM d, yyyy')}</time>
            {article.readingTime && (
              <><span>·</span><span className="flex items-center gap-1"><Clock className="w-3 h-3" />{article.readingTime} min</span></>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
