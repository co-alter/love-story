import { db } from "@/db";
import { wishes } from "@/db/schema";
import { asc } from "drizzle-orm";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(wishes).orderBy(asc(wishes.id));
  return Response.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = String(body.title ?? "").trim();
  if (!title) {
    return Response.json({ error: "请写点什么呀～" }, { status: 400 });
  }
  const [row] = await db.insert(wishes).values({ title }).returning();
  return Response.json(row, { status: 201 });
}
