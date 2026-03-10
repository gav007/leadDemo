import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  service: text("service").notNull(),
  message: text("message").notNull(),
  preferredDate: text("preferred_date"),
  status: text("status").notNull().default("new"),
  aiReply: text("ai_reply"),
  aiCategory: text("ai_category"),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
});

export const auditEvents = sqliteTable("audit_events", {
  id: text("id").primaryKey(),
  leadId: text("lead_id").notNull().references(() => leads.id, { onDelete: "cascade" }),
  eventType: text("event_type").notNull(),
  eventMessage: text("event_message").notNull(),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export const settings = sqliteTable("settings", {
  id: text("id").primaryKey(),
  businessName: text("business_name").notNull().default("Northside Electrical Dublin"),
  serviceArea: text("service_area").notNull().default("Dublin"),
  services: text("services").notNull().default("Emergency Callouts,Rewiring,Fuse Board Upgrades,Lighting Installation,EV Charger Installs"),
  promptTemplate: text("prompt_template").notNull().default("You are a professional electrician business assistant. Respond warmly and professionally to the following enquiry."),
  tone: text("tone").notNull().default("professional"),
  aiProvider: text("ai_provider").notNull().default("gemini"),
  aiModel: text("ai_model").notNull().default("gemini-2.0-flash"),
  temperature: text("temperature").notNull().default("0.7"),
});

export type Lead = typeof leads.$inferSelect;
export type AuditEvent = typeof auditEvents.$inferSelect;
export type Settings = typeof settings.$inferSelect;
