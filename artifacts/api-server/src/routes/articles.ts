import { Router } from "express";
import { db } from "@workspace/db";
import { articlesTable, categoriesTable } from "@workspace/db";
import { eq, ilike, or, desc, and } from "drizzle-orm";
import {
  ListArticlesQueryParams,
  CreateArticleBody,
  GetArticleParams,
  UpdateArticleParams,
  UpdateArticleBody,
  DeleteArticleParams,
  GetLatestArticlesQueryParams,
} from "@workspace/api-zod";

const router = Router();

// List articles with optional filters
router.get("/articles", async (req, res) => {
  try {
    const query = ListArticlesQueryParams.parse(req.query);
    const conditions = [];

    if (query.category) {
      const cat = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.slug, query.category))
        .limit(1);
      if (cat[0]) {
        conditions.push(eq(articlesTable.categoryId, cat[0].id));
      }
    }

    if (query.search) {
      conditions.push(
        or(
          ilike(articlesTable.title, `%${query.search}%`),
          ilike(articlesTable.excerpt, `%${query.search}%`),
          ilike(articlesTable.content, `%${query.search}%`)
        )!
      );
    }

    const rows = await db
      .select({
        id: articlesTable.id,
        title: articlesTable.title,
        excerpt: articlesTable.excerpt,
        content: articlesTable.content,
        author: articlesTable.author,
        categoryId: articlesTable.categoryId,
        categoryName: categoriesTable.name,
        publishedAt: articlesTable.publishedAt,
        featured: articlesTable.featured,
        coverImage: articlesTable.coverImage,
        readingTime: articlesTable.readingTime,
      })
      .from(articlesTable)
      .innerJoin(categoriesTable, eq(articlesTable.categoryId, categoriesTable.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(articlesTable.publishedAt))
      .limit(query.limit ?? 50)
      .offset(query.offset ?? 0);

    res.json(rows.map(r => ({ ...r, publishedAt: r.publishedAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get featured articles
router.get("/articles/featured", async (req, res) => {
  try {
    const rows = await db
      .select({
        id: articlesTable.id,
        title: articlesTable.title,
        excerpt: articlesTable.excerpt,
        content: articlesTable.content,
        author: articlesTable.author,
        categoryId: articlesTable.categoryId,
        categoryName: categoriesTable.name,
        publishedAt: articlesTable.publishedAt,
        featured: articlesTable.featured,
        coverImage: articlesTable.coverImage,
        readingTime: articlesTable.readingTime,
      })
      .from(articlesTable)
      .innerJoin(categoriesTable, eq(articlesTable.categoryId, categoriesTable.id))
      .where(eq(articlesTable.featured, true))
      .orderBy(desc(articlesTable.publishedAt))
      .limit(5);

    res.json(rows.map(r => ({ ...r, publishedAt: r.publishedAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get latest articles
router.get("/articles/latest", async (req, res) => {
  try {
    const query = GetLatestArticlesQueryParams.parse(req.query);
    const rows = await db
      .select({
        id: articlesTable.id,
        title: articlesTable.title,
        excerpt: articlesTable.excerpt,
        content: articlesTable.content,
        author: articlesTable.author,
        categoryId: articlesTable.categoryId,
        categoryName: categoriesTable.name,
        publishedAt: articlesTable.publishedAt,
        featured: articlesTable.featured,
        coverImage: articlesTable.coverImage,
        readingTime: articlesTable.readingTime,
      })
      .from(articlesTable)
      .innerJoin(categoriesTable, eq(articlesTable.categoryId, categoriesTable.id))
      .orderBy(desc(articlesTable.publishedAt))
      .limit(query.limit ?? 10);

    res.json(rows.map(r => ({ ...r, publishedAt: r.publishedAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single article
router.get("/articles/:id", async (req, res) => {
  try {
    const { id } = GetArticleParams.parse({ id: Number(req.params.id) });
    const rows = await db
      .select({
        id: articlesTable.id,
        title: articlesTable.title,
        excerpt: articlesTable.excerpt,
        content: articlesTable.content,
        author: articlesTable.author,
        categoryId: articlesTable.categoryId,
        categoryName: categoriesTable.name,
        publishedAt: articlesTable.publishedAt,
        featured: articlesTable.featured,
        coverImage: articlesTable.coverImage,
        readingTime: articlesTable.readingTime,
      })
      .from(articlesTable)
      .innerJoin(categoriesTable, eq(articlesTable.categoryId, categoriesTable.id))
      .where(eq(articlesTable.id, id))
      .limit(1);

    if (!rows[0]) {
      res.status(404).json({ error: "Article not found" });
      return;
    }
    res.json({ ...rows[0], publishedAt: rows[0].publishedAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create article
router.post("/articles", async (req, res) => {
  try {
    const body = CreateArticleBody.parse(req.body);
    const wordCount = body.content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);

    const [article] = await db
      .insert(articlesTable)
      .values({
        title: body.title,
        excerpt: body.excerpt,
        content: body.content,
        author: body.author,
        categoryId: body.categoryId,
        featured: body.featured ?? false,
        coverImage: body.coverImage ?? null,
        readingTime,
      })
      .returning();

    const cat = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, article.categoryId))
      .limit(1);

    res.status(201).json({
      ...article,
      categoryName: cat[0]?.name ?? "",
      publishedAt: article.publishedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

// Update article
router.patch("/articles/:id", async (req, res) => {
  try {
    const { id } = UpdateArticleParams.parse({ id: Number(req.params.id) });
    const body = UpdateArticleBody.parse(req.body);

    const updateData: Record<string, unknown> = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.excerpt !== undefined) updateData.excerpt = body.excerpt;
    if (body.content !== undefined) {
      updateData.content = body.content;
      updateData.readingTime = Math.ceil(body.content.split(/\s+/).length / 200);
    }
    if (body.author !== undefined) updateData.author = body.author;
    if (body.categoryId !== undefined) updateData.categoryId = body.categoryId;
    if (body.featured !== undefined) updateData.featured = body.featured;
    if (body.coverImage !== undefined) updateData.coverImage = body.coverImage;

    const [article] = await db
      .update(articlesTable)
      .set(updateData)
      .where(eq(articlesTable.id, id))
      .returning();

    if (!article) {
      res.status(404).json({ error: "Article not found" });
      return;
    }

    const cat = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, article.categoryId))
      .limit(1);

    res.json({
      ...article,
      categoryName: cat[0]?.name ?? "",
      publishedAt: article.publishedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

// Delete article
router.delete("/articles/:id", async (req, res) => {
  try {
    const { id } = DeleteArticleParams.parse({ id: Number(req.params.id) });
    await db.delete(articlesTable).where(eq(articlesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
