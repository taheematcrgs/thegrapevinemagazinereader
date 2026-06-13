import { useListCategories, useListArticles } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const stagger = { animate: { transition: { staggerChildren: 0.06 } } };
const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

export default function Categories() {
  const { data: categories, isLoading } = useListCategories();
  const { data: articles } = useListArticles({});

  const getCount = (catId: number) =>
    articles?.filter(a => a.categoryId === catId).length ?? 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-12"
      >
        <h1 className="text-5xl font-bold mb-3 tracking-tight">Issues</h1>
        <p className="text-muted-foreground text-lg">Browse all sections of The Grapevine.</p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      ) : (
        <motion.div variants={stagger} initial="initial" animate="animate"
          className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {categories?.map(cat => (
            <motion.div key={cat.id} variants={fadeUp}>
              <Link href={`/categories/${cat.slug}`} className="group block">
                <motion.div
                  whileHover={{ y: -4, scale: 1.015 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="rounded-2xl overflow-hidden relative p-6 min-h-[140px] flex flex-col justify-between"
                  style={{
                    background: "rgba(255,255,255,0.18)",
                    backdropFilter: "blur(48px) saturate(2.0) brightness(1.06)",
                    WebkitBackdropFilter: "blur(48px) saturate(2.0) brightness(1.06)",
                    border: "1px solid rgba(255,255,255,0.52)",
                    boxShadow: [
                      "inset 0 1.5px 0 0 rgba(255,255,255,0.82)",
                      "inset 0 0 0 1px rgba(255,255,255,0.10)",
                      "0 4px 24px rgba(0,0,0,0.07)",
                    ].join(", "),
                  }}
                >
                  <div className="absolute inset-0 pointer-events-none"
                    style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 50%, rgba(200,220,255,0.08) 100%)" }} />
                  <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: cat.color }} />

                  <div className="relative z-10 flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-bold group-hover:text-primary transition-colors duration-200 mb-1">
                        {cat.name}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {getCount(cat.id)} {getCount(cat.id) === 1 ? "article" : "articles"}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                      style={{ background: cat.color }}>
                      {getCount(cat.id)}
                    </div>
                  </div>

                  <div className="relative z-10 mt-4">
                    <span className="text-sm font-medium text-primary flex items-center gap-1.5 group-hover:gap-2.5 transition-all duration-200">
                      View articles <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
