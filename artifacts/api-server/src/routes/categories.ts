import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, articlesTable } from "@workspace/db";
import { CreateCategoryBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { getSessionUser } from "./auth";
import { usersTable } from "@workspace/db";

const router = Router();

async function requireAdmin(req: any, res: any): Promise<boolean> {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const userId = getSessionUser(token);
  if (!userId) { res.status(401).json({ error: "Not authenticated" }); return false; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user || (user.role !== "admin" && user.role !== "owner")) {
    res.status(403).json({ error: "Admin access required" }); return false;
  }
  return true;
}

router.get("/categories", async (req, res) => {
  try {
    const rows = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/categories", async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  try {
    const body = CreateCategoryBody.parse(req.body);
    const [category] = await db.insert(categoriesTable).values(body).returning();
    res.status(201).json(category);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.delete("/categories/:id", async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

    const articles = await db.select({ id: articlesTable.id })
      .from(articlesTable).where(eq(articlesTable.categoryId, id)).limit(1);

    if (articles.length > 0) {
      res.status(400).json({ error: "Move or delete all articles in this issue before removing it." });
      return;
    }

    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
