import { NextRequest, NextResponse } from "next/server";
import { updateLeadStatus } from "@/lib/workflow";
import type { LeadStatus } from "@/lib/constants";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { status, note } = body;

  if (!status) {
    return NextResponse.json({ error: "Status is required" }, { status: 400 });
  }

  await updateLeadStatus(id, status as LeadStatus, note);
  return NextResponse.json({ success: true });
}
