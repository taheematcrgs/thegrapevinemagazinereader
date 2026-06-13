import { useListCategories, useListArticles } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

export default function Categories() {
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { data: articles, isLoading: isLoadingArticles } = useListArticles();

  if (isLoadingCategories || isLoadingArticles) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-12 w-48 mb-3 shimmer" />
        <Skeleton className="h-5 w-72 mb-10" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-36 w-full rounded-2xl shimmer" />)}
        </div>
      </div>
    );
  }

  const getCount = (categoryId: number) =>
    articles?.filter(a => a.categoryId === categoryId).length || 0;

  return (
    <div className="relative">
      <div className="bg-blob bg-blob-1" style={{ opacity: 0.07 }} />
      <div className="container mx-auto px-4 py-12 max-w-5xl relative z-10">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-12"
        >
          <h1 className="text-5xl font-bold font-serif mb-3 tracking-tight">Issues</h1>
          <p className="text-xl text-muted-foreground">Browse all sections of The Grapevine.</p>
        </motion.header>

        <motion.div
          variants={stagger}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {categories?.map(category => {
            const count = getCount(category.id);
            return (
              <motion.div key={category.id} variants={fadeUp}>
                <Link href={`/categories/${category.slug}`} className="group block h-full">
                  <motion.div
                    whileHover={{ y: -3, scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    className="glass-card rounded-2xl p-8 h-full relative overflow-hidden cursor-pointer hover:border-primary/20 transition-colors"
                  >
                    {/* Colour accent strip */}
                    <div
                      className="absolute top-0 left-0 w-full h-1 rounded-t-2xl transition-all duration-500"
                      style={{ background: `linear-gradient(90deg, ${category.color}, ${category.color}88)` }}
                    />
                    {/* Background tint on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-400 pointer-events-none rounded-2xl"
                      style={{ backgroundColor: category.color }}
                    />

                    <div className="relative z-10 flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold font-serif group-hover:text-primary transition-colors duration-200 mb-2">
                          {category.name}
                        </h2>
                        <p className="text-muted-foreground text-sm">
                          {count} {count === 1 ? "article" : "articles"}
                        </p>
                      </div>
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm"
                        style={{ backgroundColor: category.color }}
                      >
                        {count}
                      </div>
                    </div>

                    <div className="relative z-10 mt-6 flex items-center gap-1.5 text-sm text-muted-foreground group-hover:text-primary transition-colors duration-200">
                      View articles
                      <motion.span
                        animate={{ x: 0 }}
                        whileHover={{ x: 3 }}
                      >
                        <ArrowRight className="w-4 h-4" />
                      </motion.span>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
