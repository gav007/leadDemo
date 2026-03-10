import { db } from "@/lib/db";
import { leads, auditEvents } from "@/lib/schema";
import { generateAIReply, LeadInput } from "@/lib/ai";
import { eq } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import type { LeadStatus } from "@/lib/constants";

export async function processNewLead(leadInput: LeadInput) {
  const id = createId();

  // 1. Save the lead
  await db.insert(leads).values({
    id,
    name: leadInput.name,
    email: leadInput.email,
    phone: leadInput.phone ?? null,
    service: leadInput.service,
    message: leadInput.message,
    preferredDate: leadInput.preferredDate ?? null,
    status: "new",
  });

  // 2. Log creation
  await db.insert(auditEvents).values({
    id: createId(),
    leadId: id,
    eventType: "lead_created",
    eventMessage: `Lead created for ${leadInput.name} (${leadInput.email}) — Service: ${leadInput.service}`,
  });

  // 3. Generate AI reply
  try {
    const { reply, category } = await generateAIReply(leadInput);

    await db.update(leads).set({ aiReply: reply, aiCategory: category }).where(eq(leads.id, id));

    await db.insert(auditEvents).values({
      id: createId(),
      leadId: id,
      eventType: "ai_reply_generated",
      eventMessage: `AI reply generated. Category: ${category}`,
    });

    return { id, ...leadInput, aiReply: reply, aiCategory: category, status: "new" };
  } catch (err) {
    await db.insert(auditEvents).values({
      id: createId(),
      leadId: id,
      eventType: "ai_reply_failed",
      eventMessage: `AI reply generation failed: ${err instanceof Error ? err.message : String(err)}`,
    });
    return { id, ...leadInput, status: "new" };
  }
}

export async function updateLeadStatus(leadId: string, newStatus: LeadStatus, adminNote?: string) {
  const lead = await db.select().from(leads).where(eq(leads.id, leadId)).get();
  if (!lead) throw new Error("Lead not found");

  const oldStatus = lead.status;

  await db.update(leads).set({ status: newStatus }).where(eq(leads.id, leadId));

  await db.insert(auditEvents).values({
    id: createId(),
    leadId,
    eventType: "status_changed",
    eventMessage: `Status changed from "${oldStatus}" to "${newStatus}"${adminNote ? ` — Note: ${adminNote}` : ""}`,
  });
}

export async function updateLeadReply(leadId: string, reply: string) {
  await db.update(leads).set({ aiReply: reply }).where(eq(leads.id, leadId));

  await db.insert(auditEvents).values({
    id: createId(),
    leadId,
    eventType: "admin_edited_reply",
    eventMessage: "Admin edited the AI draft reply",
  });
}

export async function triggerFollowUp(leadId: string) {
  const lead = await db.select().from(leads).where(eq(leads.id, leadId)).get();
  if (!lead) throw new Error("Lead not found");

  await db.insert(auditEvents).values({
    id: createId(),
    leadId,
    eventType: "followup_triggered",
    eventMessage: `Follow-up triggered for ${lead.name}`,
  });

  await db.update(leads).set({ status: "contacted" }).where(eq(leads.id, leadId));
}
