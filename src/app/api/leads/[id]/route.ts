import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { leads, auditEvents } from "@/lib/schema";
import { eq, asc } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await db.select().from(leads).where(eq(leads.id, id)).get();
  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const events = await db
    .select()
    .from(auditEvents)
    .where(eq(auditEvents.leadId, id))
    .orderBy(asc(auditEvents.createdAt));

  return NextResponse.json({ ...lead, auditEvents: events });
}
