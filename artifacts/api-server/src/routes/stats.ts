import { Router } from "express";
import { db, helpRequestsTable, usersTable } from "@workspace/db";
import { eq, desc, count } from "drizzle-orm";

const router = Router();

router.get("/stats/summary", async (req, res): Promise<void> => {
  const allRequests = await db.select().from(helpRequestsTable);
  const allUsers = await db.select().from(usersTable);

  const totalRequests = allRequests.length;
  const openRequests = allRequests.filter(r => r.status === "open").length;
  const completedRequests = allRequests.filter(r => r.status === "completed").length;
  const emergencyRequests = allRequests.filter(r => r.urgency === "emergency" && r.status === "open").length;
  const totalHelpers = allUsers.length;

  const categoryCounts: Record<string, number> = {};
  for (const r of allRequests) {
    categoryCounts[r.category] = (categoryCounts[r.category] ?? 0) + 1;
  }

  res.json({
    totalRequests,
    openRequests,
    completedRequests,
    emergencyRequests,
    totalHelpers,
    categoryCounts,
  });
});

router.get("/stats/recent-activity", async (req, res): Promise<void> => {
  const limit = Number(req.query.limit) || 10;
  const rows = await db.select().from(helpRequestsTable)
    .orderBy(desc(helpRequestsTable.updatedAt))
    .limit(limit);

  const enriched = await Promise.all(rows.map(async (req_) => {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, req_.requesterId));
    const requester = users[0];
    let helperName: string | null = null;
    if (req_.helperId) {
      const helpers = await db.select().from(usersTable).where(eq(usersTable.id, req_.helperId));
      helperName = helpers[0]?.name ?? null;
    }
    return {
      id: req_.id,
      title: req_.title,
      description: req_.description,
      category: req_.category,
      urgency: req_.urgency,
      status: req_.status,
      location: req_.location,
      latitude: req_.latitude ?? null,
      longitude: req_.longitude ?? null,
      requesterId: req_.requesterId,
      requesterName: requester?.name ?? "Unknown",
      helperId: req_.helperId ?? null,
      helperName: helperName,
      createdAt: req_.createdAt.toISOString(),
      updatedAt: req_.updatedAt.toISOString(),
    };
  }));

  res.json(enriched);
});

router.get("/stats/emergency-alerts", async (req, res): Promise<void> => {
  const rows = await db.select().from(helpRequestsTable)
    .where(eq(helpRequestsTable.urgency, "emergency"))
    .orderBy(desc(helpRequestsTable.createdAt));

  const enriched = await Promise.all(rows.map(async (req_) => {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, req_.requesterId));
    const requester = users[0];
    let helperName: string | null = null;
    if (req_.helperId) {
      const helpers = await db.select().from(usersTable).where(eq(usersTable.id, req_.helperId));
      helperName = helpers[0]?.name ?? null;
    }
    return {
      id: req_.id,
      title: req_.title,
      description: req_.description,
      category: req_.category,
      urgency: req_.urgency,
      status: req_.status,
      location: req_.location,
      latitude: req_.latitude ?? null,
      longitude: req_.longitude ?? null,
      requesterId: req_.requesterId,
      requesterName: requester?.name ?? "Unknown",
      helperId: req_.helperId ?? null,
      helperName: helperName,
      createdAt: req_.createdAt.toISOString(),
      updatedAt: req_.updatedAt.toISOString(),
    };
  }));

  res.json(enriched);
});

export default router;
