import { Router } from "express";
import { db, usersTable, helpRequestsTable, messagesTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { CreateUserBody, GetUserParams } from "@workspace/api-zod";

const router = Router();

router.get("/users", async (req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    avatarUrl: u.avatarUrl ?? null,
    location: u.location ?? null,
    helpCount: u.helpCount,
    createdAt: u.createdAt.toISOString(),
  })));
});

router.post("/users", async (req, res): Promise<void> => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { name, email, location } = parsed.data;
  const [user] = await db.insert(usersTable).values({ name, email, location }).returning();
  res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl ?? null,
    location: user.location ?? null,
    helpCount: user.helpCount,
    createdAt: user.createdAt.toISOString(),
  });
});

router.get("/users/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = GetUserParams.safeParse({ id: Number(raw) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, parsed.data.id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl ?? null,
    location: user.location ?? null,
    helpCount: user.helpCount,
    createdAt: user.createdAt.toISOString(),
  });
});

router.get("/users/:id/inbox", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const userId = Number(raw);
  if (isNaN(userId)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  const sinceParam = req.query.since;
  const since = sinceParam && typeof sinceParam === "string" ? new Date(sinceParam) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Get all requests where this user is the requester
  const myRequests = await db.select().from(helpRequestsTable).where(eq(helpRequestsTable.requesterId, userId));
  if (myRequests.length === 0) {
    res.json([]);
    return;
  }

  const requestIds = myRequests.map(r => r.id);

  // Get all messages on those requests from OTHER people, since the timestamp
  const allMessages: {
    id: number; helpRequestId: number; senderId: number; content: string; createdAt: Date;
  }[] = [];

  for (const reqId of requestIds) {
    const msgs = await db.select().from(messagesTable)
      .where(and(eq(messagesTable.helpRequestId, reqId), gt(messagesTable.createdAt, since)));
    for (const m of msgs) {
      if (m.senderId !== userId) {
        allMessages.push(m);
      }
    }
  }

  // Sort by newest first
  allMessages.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  // Enrich with sender name and request title
  const enriched = await Promise.all(allMessages.map(async (m) => {
    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
    const request = myRequests.find(r => r.id === m.helpRequestId);
    return {
      id: m.id,
      helpRequestId: m.helpRequestId,
      helpRequestTitle: request?.title ?? "Unknown Request",
      senderId: m.senderId,
      senderName: sender?.name ?? "Someone",
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    };
  }));

  res.json(enriched);
});

export default router;
