import { Router } from "express";
import { db, helpRequestsTable, usersTable, messagesTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import {
  CreateHelpRequestBody,
  GetHelpRequestParams,
  UpdateHelpRequestParams,
  UpdateHelpRequestBody,
  AcceptHelpRequestParams,
  AcceptHelpRequestBody,
  ListHelpRequestsQueryParams,
  ListMessagesParams,
  CreateMessageParams,
  CreateMessageBody,
} from "@workspace/api-zod";

const router = Router();

async function enrichRequest(req: typeof helpRequestsTable.$inferSelect) {
  const [requester] = await db.select().from(usersTable).where(eq(usersTable.id, req.requesterId));
  let helperName: string | null = null;
  if (req.helperId) {
    const [helper] = await db.select().from(usersTable).where(eq(usersTable.id, req.helperId));
    helperName = helper?.name ?? null;
  }
  return {
    id: req.id,
    title: req.title,
    description: req.description,
    category: req.category,
    urgency: req.urgency,
    status: req.status,
    location: req.location,
    latitude: req.latitude ?? null,
    longitude: req.longitude ?? null,
    requesterId: req.requesterId,
    requesterName: requester?.name ?? "Unknown",
    helperId: req.helperId ?? null,
    helperName: helperName,
    createdAt: req.createdAt.toISOString(),
    updatedAt: req.updatedAt.toISOString(),
  };
}

router.get("/help-requests", async (req, res): Promise<void> => {
  const parsed = ListHelpRequestsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { status, urgency, category, limit } = parsed.data;

  const conditions = [];
  if (status) conditions.push(eq(helpRequestsTable.status, status));
  if (urgency) conditions.push(eq(helpRequestsTable.urgency, urgency));
  if (category) conditions.push(eq(helpRequestsTable.category, category));

  const rows = await db.select().from(helpRequestsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(helpRequestsTable.createdAt))
    .limit(limit ?? 50);

  const enriched = await Promise.all(rows.map(enrichRequest));
  res.json(enriched);
});

router.post("/help-requests", async (req, res): Promise<void> => {
  const parsed = CreateHelpRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const data = parsed.data;
  const [row] = await db.insert(helpRequestsTable).values({
    title: data.title,
    description: data.description,
    category: data.category,
    urgency: data.urgency,
    location: data.location,
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    requesterId: data.requesterId,
    status: "open",
  }).returning();
  const enriched = await enrichRequest(row);
  res.status(201).json(enriched);
});

router.get("/help-requests/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = GetHelpRequestParams.safeParse({ id: Number(raw) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(helpRequestsTable).where(eq(helpRequestsTable.id, parsed.data.id));
  if (!row) {
    res.status(404).json({ error: "Help request not found" });
    return;
  }
  const enriched = await enrichRequest(row);
  res.json(enriched);
});

router.patch("/help-requests/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const paramParsed = UpdateHelpRequestParams.safeParse({ id: Number(rawId) });
  if (!paramParsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const bodyParsed = UpdateHelpRequestBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (bodyParsed.data.status !== undefined) updates.status = bodyParsed.data.status;
  if (bodyParsed.data.title !== undefined) updates.title = bodyParsed.data.title;
  if (bodyParsed.data.description !== undefined) updates.description = bodyParsed.data.description;
  if (bodyParsed.data.urgency !== undefined) updates.urgency = bodyParsed.data.urgency;

  const [row] = await db.update(helpRequestsTable)
    .set(updates)
    .where(eq(helpRequestsTable.id, paramParsed.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Help request not found" });
    return;
  }
  const enriched = await enrichRequest(row);
  res.json(enriched);
});

router.post("/help-requests/:id/accept", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const paramParsed = AcceptHelpRequestParams.safeParse({ id: Number(rawId) });
  if (!paramParsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const bodyParsed = AcceptHelpRequestBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.update(helpRequestsTable)
    .set({ helperId: bodyParsed.data.helperId, status: "accepted", updatedAt: new Date() })
    .where(and(eq(helpRequestsTable.id, paramParsed.data.id), eq(helpRequestsTable.status, "open")))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Help request not found or not open" });
    return;
  }
  // Increment helper's help count
  await db.update(usersTable)
    .set({ helpCount: db.$count(messagesTable) })
    .where(eq(usersTable.id, bodyParsed.data.helperId));
  const enriched = await enrichRequest(row);
  res.json(enriched);
});

router.delete("/help-requests/:id/delete", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = Number(raw);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [deleted] = await db.delete(helpRequestsTable).where(eq(helpRequestsTable.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Help request not found" });
    return;
  }
  // Also delete associated messages
  await db.delete(messagesTable).where(eq(messagesTable.helpRequestId, id));
  res.json({ success: true });
});

// Messages
router.get("/help-requests/:id/messages", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = ListMessagesParams.safeParse({ id: Number(raw) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const msgs = await db.select().from(messagesTable)
    .where(eq(messagesTable.helpRequestId, parsed.data.id))
    .orderBy(messagesTable.createdAt);

  const enriched = await Promise.all(msgs.map(async (m) => {
    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
    return {
      id: m.id,
      helpRequestId: m.helpRequestId,
      senderId: m.senderId,
      senderName: sender?.name ?? "Unknown",
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    };
  }));

  res.json(enriched);
});

router.post("/help-requests/:id/messages", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const paramParsed = CreateMessageParams.safeParse({ id: Number(rawId) });
  if (!paramParsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const bodyParsed = CreateMessageBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [msg] = await db.insert(messagesTable).values({
    helpRequestId: paramParsed.data.id,
    senderId: bodyParsed.data.senderId,
    content: bodyParsed.data.content,
  }).returning();
  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, msg.senderId));
  res.status(201).json({
    id: msg.id,
    helpRequestId: msg.helpRequestId,
    senderId: msg.senderId,
    senderName: sender?.name ?? "Unknown",
    content: msg.content,
    createdAt: msg.createdAt.toISOString(),
  });
});

export default router;
