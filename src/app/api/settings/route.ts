import { db } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

async function getOrCreate() {
  const rows = await db.select().from(settings).limit(1);
  if (rows.length > 0) return rows[0];
  const [row] = await db.insert(settings).values({}).returning();
  return row;
}

export async function GET() {
  const row = await getOrCreate();
  return Response.json(row);
}

export async function PUT(req: NextRequest) {
  const current = await getOrCreate();
  const body = await req.json();

  const [row] = await db
    .update(settings)
    .set({
      girlName: String(body.girlName ?? current.girlName).trim() || current.girlName,
      boyName: String(body.boyName ?? current.boyName).trim() || current.boyName,
      anniversary: String(body.anniversary ?? current.anniversary),
      loveQuote: String(body.loveQuote ?? current.loveQuote),
    })
    .where(eq(settings.id, current.id))
    .returning();

  return Response.json(row);
}
