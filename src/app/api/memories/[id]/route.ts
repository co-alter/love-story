import { db } from "@/db";
import { memories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const memoryId = Number(id);
  if (!Number.isFinite(memoryId)) {
    return Response.json({ error: "无效的 ID" }, { status: 400 });
  }

  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const memoryDate = String(body.memoryDate ?? "").trim();
  if (!title || !memoryDate) {
    return Response.json({ error: "标题和日期是必填的哦～" }, { status: 400 });
  }

  const [row] = await db
    .update(memories)
    .set({
      title,
      memoryDate,
      content: String(body.content ?? ""),
      location: String(body.location ?? ""),
      mood: String(body.mood ?? "💕"),
      imageUrl: String(body.imageUrl ?? ""),
    })
    .where(eq(memories.id, memoryId))
    .returning();

  if (!row) {
    return Response.json({ error: "找不到这条回忆" }, { status: 404 });
  }
  return Response.json(row);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const memoryId = Number(id);
  if (!Number.isFinite(memoryId)) {
    return Response.json({ error: "无效的 ID" }, { status: 400 });
  }

  await db.delete(memories).where(eq(memories.id, memoryId));
  return Response.json({ ok: true });
}
