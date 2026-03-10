export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { leads, auditEvents, settings } from "@/lib/schema";
import { createId } from "@paralleldrive/cuid2";

const DEMO_LEADS = [
  {
    name: "Patrick Murphy",
    email: "pmurphy@example.ie",
    phone: "085 123 4567",
    service: "EV Charger Install",
    message: "Just bought a Tesla Model 3 and need a home charger installed in my garage. I have a standard 3-phase supply. Looking to get this done ASAP.",
    preferredDate: "2024-03-15",
    status: "new",
    aiCategory: "ev-charger",
  },
  {
    name: "Sinead O'Brien",
    email: "sinead.obrien@gmail.com",
    phone: "086 234 5678",
    service: "Fuse Board Upgrade",
    message: "Our old fuse board keeps tripping when we run the washing machine and dishwasher at the same time. We're in a 1960s semi-d. Would like to upgrade to a proper consumer unit.",
    preferredDate: "2024-03-20",
    status: "contacted",
    aiCategory: "fuse-board",
  },
  {
    name: "Declan Walsh",
    email: "declan.w@hotmail.com",
    phone: "087 345 6789",
    service: "Emergency Callout",
    message: "Complete power outage in the kitchen, no sockets working at all. Not a trip switch issue. Needs urgent attention.",
    preferredDate: null,
    status: "booked",
    aiCategory: "emergency",
  },
  {
    name: "Aoife Kelly",
    email: "aoife.kelly@company.ie",
    phone: "083 456 7890",
    service: "Rewiring",
    message: "We're renovating a 3-bed terraced house in Clontarf. The electrics are original from the 1950s and we need a full rewire as part of the renovation. Happy to get a quote.",
    preferredDate: "2024-04-01",
    status: "quoted",
    aiCategory: "rewiring",
  },
  {
    name: "Brian Connolly",
    email: "b.connolly@gmail.com",
    phone: "089 567 8901",
    service: "Lighting Installation",
    message: "Looking to install recessed LED downlights throughout the living room and hallway. About 20 lights in total. Can you provide a quote?",
    preferredDate: "2024-03-25",
    status: "won",
    aiCategory: "lighting",
  },
];

export async function POST() {
  try {
  // Clear existing data
  await db.delete(auditEvents);
  await db.delete(leads);

  // Initialize settings
  const existingSettings = await db.select().from(settings).get();
  if (!existingSettings) {
    await db.insert(settings).values({ id: createId() });
  }

  const aiReplyMap: Record<string, (name: string) => string> = {
    "ev-charger": (name) => `Hi ${name},\n\nThank you for getting in touch with Northside Electrical Dublin! We'd be delighted to install your EV charger — this is one of our most popular services right now.\n\nWe carry out SEAI-registered EV charger installations and can handle the Grant Claim for you. Given your 3-phase supply, you have great options for a fast charger.\n\nWe'll give you a call to arrange a site visit and provide a full quote. Should take about 1-2 hours to install once we're on site.\n\nLooking forward to helping you charge up!\n\nKind regards,\nNorthside Electrical Dublin`,
    "fuse-board": (name) => `Hi ${name},\n\nThanks for reaching out! Tripping fuses are frustrating — and a sure sign it's time to upgrade that old board to a modern consumer unit.\n\nWe specialise in fuse board upgrades throughout Dublin and can typically complete the work in a day. We'll also carry out a full visual inspection of your wiring as part of the upgrade.\n\nWe'll be in touch to arrange a convenient time for a free survey and quotation.\n\nKind regards,\nNorthside Electrical Dublin`,
    "emergency": (name) => `Hi ${name},\n\nThank you for contacting us — we understand this is urgent.\n\nOur emergency callout team is available and we're prioritising your job. A complete loss of power to kitchen sockets is likely a blown RCD or a more serious fault — either way, it needs attention right away.\n\nWe'll call you within the next 30 minutes to confirm our arrival time.\n\nStay safe,\nNorthside Electrical Dublin`,
    "rewiring": (name) => `Hi ${name},\n\nExcellent news on the renovation project! A full rewire on a 1950s property is absolutely the right call — original wiring from that era isn't safe by modern standards.\n\nWe work closely with renovation teams and can coordinate with your builder to ensure the rewire fits your timeline. We'll carry out an initial survey, provide a detailed scope of works, and give you a fixed price quote.\n\nWe'll be in touch to arrange the survey visit.\n\nKind regards,\nNorthside Electrical Dublin`,
    "lighting": (name) => `Hi ${name},\n\nGreat choice — LED recessed downlights make a massive difference to a room! We install these all the time and can have your living room and hallway transformed in a day.\n\nWe'll measure up, advise on positioning and dimmer options, and give you a full quote including materials.\n\nWe'll call you to arrange a visit at a time that suits you.\n\nKind regards,\nNorthside Electrical Dublin`,
  };

  for (const demo of DEMO_LEADS) {
    const { status, aiCategory, ...leadData } = demo;
    const id = createId();

    const replyFn = aiReplyMap[aiCategory ?? ""];
    const aiReply = replyFn ? replyFn(leadData.name) : "Thank you for your enquiry. We will be in touch shortly.";

    await db.insert(leads).values({
      id,
      ...leadData,
      status,
      aiCategory,
      aiReply,
    });

    await db.insert(auditEvents).values([
      {
        id: createId(),
        leadId: id,
        eventType: "lead_created",
        eventMessage: `Lead created for ${leadData.name} (${leadData.email}) — Service: ${leadData.service}`,
      },
      {
        id: createId(),
        leadId: id,
        eventType: "ai_reply_generated",
        eventMessage: `AI reply generated. Category: ${aiCategory}`,
      },
      ...(status !== "new" ? [{
        id: createId(),
        leadId: id,
        eventType: "status_changed",
        eventMessage: `Status changed from "new" to "${status}"`,
      }] : []),
    ]);
  }

  const count = (await db.select().from(leads)).length;
  return NextResponse.json({ success: true, leadsSeeded: count });
  } catch (err) {
    console.error("Seed error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
