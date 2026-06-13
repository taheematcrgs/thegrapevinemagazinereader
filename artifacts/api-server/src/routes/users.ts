import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, ne } from "drizzle-orm";
import { CreateUserBody } from "@workspace/api-zod";
import { getSessionUser } from "./auth";

const router = Router();

async function requireOwner(req: any, res: any): Promise<boolean> {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const userId = getSessionUser(token);
  if (!userId) { res.status(401).json({ error: "Not authenticated" }); return false; }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user || user.role !== "owner") { res.status(403).json({ error: "Owner access required" }); return false; }
  return true;
}

router.get("/users", async (req, res) => {
  if (!(await requireOwner(req, res))) return;
  try {
    const users = await db.select({
      id: usersTable.id,
      email: usersTable.email,
      role: usersTable.role,
    }).from(usersTable).where(ne(usersTable.role, "reader")).orderBy(usersTable.createdAt);
    res.json(users);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users", async (req, res) => {
  if (!(await requireOwner(req, res))) return;
  try {
    const body = CreateUserBody.parse(req.body);
    const hash = await bcrypt.hash(body.password, 10);
    const [user] = await db.insert(usersTable).values({
      email: body.email.toLowerCase(),
      passwordHash: hash,
      role: body.role as "admin" | "reader",
    }).returning({ id: usersTable.id, email: usersTable.email, role: usersTable.role });
    res.status(201).json(user);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Email already exists or invalid request" });
  }
});

router.delete("/users/:id", async (req, res) => {
  if (!(await requireOwner(req, res))) return;
  try {
    const id = Number(req.params.id);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (user?.role === "owner") {
      res.status(403).json({ error: "Cannot remove the owner account" });
      return;
    }
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
