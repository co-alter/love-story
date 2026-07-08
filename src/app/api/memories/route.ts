import { db } from "@/db";
import { memories } from "@/db/schema";
import { desc } from "drizzle-orm";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db
    .select()
    .from(memories)
    .orderBy(desc(memories.memoryDate), desc(memories.id));
  return Response.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const memoryDate = String(body.memoryDate ?? "").trim();

  if (!title || !memoryDate) {
    return Response.json(
      { error: "标题和日期是必填的哦～" },
      { status: 400 }
    );
  }

  const [row] = await db
    .insert(memories)
    .values({
      title,
      memoryDate,
      content: String(body.content ?? ""),
      location: String(body.location ?? ""),
      mood: String(body.mood ?? "💕"),
      imageUrl: String(body.imageUrl ?? ""),
    })
    .returning();

  return Response.json(row, { status: 201 });
}
