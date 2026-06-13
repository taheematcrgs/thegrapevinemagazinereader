import { Router } from "express";
import { db } from "@workspace/db";
import { commentsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router = Router();

router.get("/articles/:id/comments", async (req, res) => {
  try {
    const articleId = Number(req.params.id);
    if (isNaN(articleId)) { res.status(400).json({ error: "Invalid article ID" }); return; }
    const rows = await db
      .select()
      .from(commentsTable)
      .where(eq(commentsTable.articleId, articleId))
      .orderBy(asc(commentsTable.createdAt));
    res.json(rows.map(r => ({
      id: r.id,
      articleId: r.articleId,
      authorName: r.authorName,
      content: r.content,
      createdAt: r.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/articles/:id/comments", async (req, res) => {
  try {
    const articleId = Number(req.params.id);
    if (isNaN(articleId)) { res.status(400).json({ error: "Invalid article ID" }); return; }
    const { authorName, content } = req.body as { authorName: string; content: string };
    if (!authorName?.trim() || !content?.trim()) {
      res.status(400).json({ error: "Name and comment are required" });
      return;
    }
    const [comment] = await db.insert(commentsTable).values({
      articleId,
      authorName: authorName.trim(),
      content: content.trim(),
    }).returning();
    res.status(201).json({
      id: comment.id,
      articleId: comment.articleId,
      authorName: comment.authorName,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Could not post comment" });
  }
});

export default router;
