import { Router } from "express";
import { db } from "@workspace/db";
import { siteSettingsTable } from "@workspace/db";
import { getSessionUser } from "./auth";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function ensureSettingsRow() {
  const rows = await db.select().from(siteSettingsTable).limit(1);
  if (!rows[0]) {
    await db.insert(siteSettingsTable).values({});
  }
}

export async function initSiteSettings() {
  await ensureSettingsRow();
}

router.get("/site-settings", async (req, res) => {
  try {
    await ensureSettingsRow();
    const [settings] = await db.select().from(siteSettingsTable).limit(1);
    res.json(settings);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/site-settings", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const userId = getSessionUser(token);
    if (!userId) { res.status(401).json({ error: "Not authenticated" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    if (!user || user.role !== "owner") { res.status(403).json({ error: "Owner access required" }); return; }

    await ensureSettingsRow();
    const {
      siteName, tagline, schoolName, accentColor, aboutText, navItems,
      logoLetter, logoImageUrl, latestSectionTitle, heroTagline,
    } = req.body as Record<string, string>;

    const updates: Record<string, string | null> = {};
    if (siteName !== undefined) updates.siteName = siteName;
    if (tagline !== undefined) updates.tagline = tagline;
    if (schoolName !== undefined) updates.schoolName = schoolName;
    if (accentColor !== undefined) updates.accentColor = accentColor;
    if (aboutText !== undefined) updates.aboutText = aboutText;
    if (navItems !== undefined) updates.navItems = navItems;
    if (logoLetter !== undefined) updates.logoLetter = logoLetter;
    if (logoImageUrl !== undefined) updates.logoImageUrl = logoImageUrl || null;
    if (latestSectionTitle !== undefined) updates.latestSectionTitle = latestSectionTitle;
    if (heroTagline !== undefined) updates.heroTagline = heroTagline;

    const [updated] = await db.update(siteSettingsTable).set(updates).returning();
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Could not update settings" });
  }
});

export default router;
