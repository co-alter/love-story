import { db } from "@/db";
import { wishes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const wishId = Number(id);
  if (!Number.isFinite(wishId)) {
    return Response.json({ error: "无效的 ID" }, { status: 400 });
  }
  const body = await req.json();
  const [row] = await db
    .update(wishes)
    .set({ done: Boolean(body.done) })
    .where(eq(wishes.id, wishId))
    .returning();
  if (!row) {
    return Response.json({ error: "找不到这个心愿" }, { status: 404 });
  }
  return Response.json(row);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const wishId = Number(id);
  if (!Number.isFinite(wishId)) {
    return Response.json({ error: "无效的 ID" }, { status: 400 });
  }
  await db.delete(wishes).where(eq(wishes.id, wishId));
  return Response.json({ ok: true });
}
