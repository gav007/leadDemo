import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { settings } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";

export async function GET() {
  let s = await db.select().from(settings).get();
  if (!s) {
    await db.insert(settings).values({ id: createId() });
    s = await db.select().from(settings).get();
  }
  return NextResponse.json(s);
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  let s = await db.select().from(settings).get();

  if (!s) {
    await db.insert(settings).values({ id: createId(), ...body });
    s = await db.select().from(settings).get();
  } else {
    await db.update(settings).set(body).where(eq(settings.id, s.id));
    s = await db.select().from(settings).get();
  }

  return NextResponse.json(s);
}
