import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { leads } from "@/lib/schema";
import { processNewLead } from "@/lib/workflow";
import { desc } from "drizzle-orm";

export async function GET() {
  const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));
  return NextResponse.json(allLeads);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, phone, service, message, preferredDate } = body;

  if (!name || !email || !service || !message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const lead = await processNewLead({ name, email, phone, service, message, preferredDate });
  return NextResponse.json(lead, { status: 201 });
}
