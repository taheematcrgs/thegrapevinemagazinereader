import { useGetArticle } from "@workspace/api-client-react";
import { getGetArticleQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, MessageCircle, Send } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Comment {
  id: number;
  articleId: number;
  authorName: string;
  content: string;
  createdAt: string;
}

function CommentsSection({ articleId }: { articleId: number }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/articles/${articleId}/comments`);
      if (res.ok) setComments(await res.json());
    } catch {}
    setLoading(false);
  }, [articleId]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/articles/${articleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: name.trim(), content: text.trim() }),
      });
      if (res.ok) {
        const comment = await res.json();
        setComments(prev => [...prev, comment]);
        setText("");
        toast({ title: "Comment posted!" });
      } else {
        toast({ title: "Could not post comment", variant: "destructive" });
      }
    } catch {
      toast({ title: "Network error", variant: "destructive" });
    }
    setSubmitting(false);
  };

  return (
    <section className="mt-16 pt-8 border-t border-black/8">
      <div className="flex items-center gap-2 mb-8">
        <MessageCircle className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-bold">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </h2>
      </div>

      {/* Comment form */}
      <div className="glass-card rounded-2xl p-6 mb-8">
        <h3 className="font-semibold mb-4 text-sm uppercase tracking-wide text-muted-foreground">Leave a comment</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            className="glass-input rounded-xl"
          />
          <Textarea
            placeholder="Share your thoughts..."
            value={text}
            onChange={e => setText(e.target.value)}
            required
            rows={3}
            className="glass-input rounded-xl resize-none"
          />
          <div className="flex justify-end">
            <Button type="submit" disabled={submitting} className="rounded-xl gap-2">
              <Send className="w-3.5 h-3.5" />
              {submitting ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        </form>
      </div>

      {/* Comments list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2].map(i => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {comments.map((comment, i) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
                className="glass-card rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                    {comment.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="font-semibold text-sm">{comment.authorName}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {format(new Date(comment.createdAt), 'MMM d, yyyy · h:mm a')}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed pl-10">{comment.content}</p>
              </motion.div>
            ))}
            {comments.length === 0 && (
              <p className="text-center text-muted-foreground py-8 text-sm">
                No comments yet — be the first to share your thoughts!
              </p>
            )}
          </div>
        </AnimatePresence>
      )}
    </section>
  );
}

export default function Article() {
  const { id } = useParams();
  const articleId = Number(id);

  const { data: article, isLoading, error } = useGetArticle(articleId, {
    query: {
      enabled: !!articleId && !isNaN(articleId),
      queryKey: getGetArticleQueryKey(articleId),
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <Skeleton className="h-12 w-3/4 rounded-2xl" />
        <div className="flex gap-4">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-32 rounded-full" />
        </div>
        <Skeleton className="h-[400px] w-full rounded-2xl" />
        <div className="space-y-3">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-4 w-full rounded" />)}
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
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-10 text-center space-y-5"
      >
        <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground flex-wrap">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: (article as any).categoryColor || "#e11d48" }}
          >
            {article.categoryName}
          </span>
          <span>•</span>
          <time dateTime={article.publishedAt}>
            {format(new Date(article.publishedAt), 'MMMM d, yyyy')}
          </time>
          {article.readingTime && (
            <>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.readingTime} min read
              </span>
            </>
          )}
        </div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight">
          {article.title}
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {article.excerpt}
        </p>

        <div className="pt-2 flex items-center justify-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-base">
            {article.author.charAt(0).toUpperCase()}
          </div>
          <div className="text-left">
            <div className="font-semibold text-foreground">{article.author}</div>
            <div className="text-sm text-muted-foreground">Staff Writer</div>
          </div>
        </div>
      </motion.header>

      {article.coverImage && (
        <motion.figure
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-12 rounded-2xl overflow-hidden shadow-xl"
        >
          <AspectRatio ratio={16 / 9}>
            <img
              src={article.coverImage}
              alt={article.title}
              className="object-cover w-full h-full"
            />
          </AspectRatio>
        </motion.figure>
      )}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="prose prose-lg dark:prose-invert prose-a:text-primary hover:prose-a:text-primary/80 max-w-none"
      >
        {article.content.includes('<') ? (
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
        ) : (
          article.content.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))
        )}
      </motion.div>

      <footer className="mt-12 pt-8 border-t border-black/8 flex justify-between items-center">
        <Link href={`/categories/${article.categoryId}`} className="text-primary hover:underline font-medium text-sm">
          More in {article.categoryName}
        </Link>
        <Link href="/" className="text-muted-foreground hover:text-foreground text-sm">
          ← Back to Home
        </Link>
      </footer>

      <CommentsSection articleId={articleId} />
    </article>
  );
}
