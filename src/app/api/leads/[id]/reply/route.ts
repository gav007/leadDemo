import { NextRequest, NextResponse } from "next/server";
import { updateLeadReply, triggerFollowUp } from "@/lib/workflow";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { reply, followUp } = body;

  if (followUp) {
    await triggerFollowUp(id);
    return NextResponse.json({ success: true });
  }

  if (!reply) {
    return NextResponse.json({ error: "Reply content is required" }, { status: 400 });
  }

  await updateLeadReply(id, reply);
  return NextResponse.json({ success: true });
}
