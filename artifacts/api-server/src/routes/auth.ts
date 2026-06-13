import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { LoginBody } from "@workspace/api-zod";

const router = Router();

const OWNER_EMAIL = "thegrapevinecrgs@gmail.com";

const sessions = new Map<string, number>();

function generateToken(): string {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getSessionUser(token: string | undefined): number | null {
  if (!token) return null;
  return sessions.get(token) ?? null;
}

export async function ensureOwner() {
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, OWNER_EMAIL)).limit(1);
  if (!existing[0]) {
    const hash = await bcrypt.hash("grapevine2024owner", 10);
    await db.insert(usersTable).values({
      email: OWNER_EMAIL,
      passwordHash: hash,
      role: "owner",
    });
  } else if (existing[0].role !== "owner") {
    await db.update(usersTable).set({ role: "owner" }).where(eq(usersTable.email, OWNER_EMAIL));
  }
}

router.post("/auth/login", async (req, res) => {
  try {
    const body = LoginBody.parse(req.body);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, body.email.toLowerCase())).limit(1);
    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }
    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }
    const token = generateToken();
    sessions.set(token, user.id);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name ?? null, role: user.role } });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/auth/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const userId = getSessionUser(token);
    if (!userId) { res.status(401).json({ error: "Not authenticated" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }
    res.json({ id: user.id, email: user.email, name: user.name ?? null, role: user.role });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/auth/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const userId = getSessionUser(token);
    if (!userId) { res.status(401).json({ error: "Not authenticated" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { name, email, currentPassword, newPassword } = req.body as {
      name?: string;
      email?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const updates: Record<string, unknown> = {};

    if (name !== undefined) updates.name = name.trim() || null;
    if (email !== undefined && email !== user.email) {
      updates.email = email.toLowerCase().trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ error: "Current password required to set a new password" });
        return;
      }
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        res.status(400).json({ error: "Current password is incorrect" });
        return;
      }
      updates.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    if (Object.keys(updates).length === 0) {
      res.json({ id: user.id, email: user.email, name: user.name ?? null, role: user.role });
      return;
    }

    const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, userId)).returning();
    res.json({ id: updated.id, email: updated.email, name: updated.name ?? null, role: updated.role });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Could not update account" });
  }
});

router.post("/auth/logout", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (token) sessions.delete(token);
  res.status(204).send();
});

export default router;
