import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "@/lib/schema";
import path from "path";
import fs from "fs";

const INIT_SQL = `
  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    service TEXT NOT NULL,
    message TEXT NOT NULL,
    preferred_date TEXT,
    status TEXT NOT NULL DEFAULT 'new',
    ai_reply TEXT,
    ai_category TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS audit_events (
    id TEXT PRIMARY KEY,
    lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    event_message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    id TEXT PRIMARY KEY,
    business_name TEXT NOT NULL DEFAULT 'Northside Electrical Dublin',
    service_area TEXT NOT NULL DEFAULT 'Dublin',
    services TEXT NOT NULL DEFAULT 'Emergency Callouts,Rewiring,Fuse Board Upgrades,Lighting Installation,EV Charger Installs',
    prompt_template TEXT NOT NULL DEFAULT 'You are a professional electrician business assistant. Respond warmly and professionally to the following enquiry.',
    tone TEXT NOT NULL DEFAULT 'professional',
    ai_provider TEXT NOT NULL DEFAULT 'gemini',
    ai_model TEXT NOT NULL DEFAULT 'gemini-2.0-flash',
    temperature TEXT NOT NULL DEFAULT '0.7'
  );

  CREATE TRIGGER IF NOT EXISTS update_leads_updated_at
  AFTER UPDATE ON leads
  BEGIN
    UPDATE leads SET updated_at = datetime('now') WHERE id = NEW.id;
  END;
`;

type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>;

// Lazy singleton — only initialized on first use to avoid build-time DB access
let _db: DrizzleDb | null = null;

export function getDb(): DrizzleDb {
  if (_db) return _db;

  const DB_PATH = (process.env.DATABASE_URL ?? "file:./dev.db").replace("file:", "");
  const DB_ABS = path.isAbsolute(DB_PATH) ? DB_PATH : path.join(process.cwd(), DB_PATH);

  const dir = path.dirname(DB_ABS);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const sqlite = new Database(DB_ABS);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  // Check if settings table has the correct schema; drop+recreate if from old Prisma schema
  try {
    sqlite.prepare("SELECT business_name FROM settings LIMIT 1").get();
  } catch {
    // Old schema or missing table — recreate all tables
    sqlite.exec(`
      DROP TABLE IF EXISTS audit_events;
      DROP TABLE IF EXISTS leads;
      DROP TABLE IF EXISTS settings;
      DROP TRIGGER IF EXISTS update_leads_updated_at;
    `);
  }

  sqlite.exec(INIT_SQL);

  // Add new columns if upgrading from older schema (non-destructive)
  const addIfMissing = (table: string, col: string, def: string) => {
    try { sqlite.prepare(`SELECT ${col} FROM ${table} LIMIT 1`).get(); }
    catch { sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`); }
  };
  addIfMissing("settings", "ai_provider", "TEXT NOT NULL DEFAULT 'gemini'");
  addIfMissing("settings", "ai_model",    "TEXT NOT NULL DEFAULT 'gemini-2.0-flash'");
  addIfMissing("settings", "temperature", "TEXT NOT NULL DEFAULT '0.7'");

  _db = drizzle(sqlite, { schema });
  return _db;
}

// Lazy proxy — no DB access until first method call
export const db = new Proxy({} as DrizzleDb, {
  get(_target, prop) {
    return getDb()[prop as keyof DrizzleDb];
  },
});
