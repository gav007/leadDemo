import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/lib/db";
import { settings } from "@/lib/schema";
import { createId } from "@paralleldrive/cuid2";

export interface LeadInput {
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  preferredDate?: string;
}

function classifyService(service: string, message: string): string {
  const text = `${service} ${message}`.toLowerCase();
  if (text.includes("ev") || text.includes("charger")) return "ev-charger";
  if (text.includes("rewir")) return "rewiring";
  if (text.includes("fuse") || text.includes("board")) return "fuse-board";
  if (text.includes("emergency") || text.includes("urgent")) return "emergency";
  if (text.includes("light")) return "lighting";
  return "general";
}

async function getSettings() {
  let s = await db.select().from(settings).get();
  if (!s) {
    await db.insert(settings).values({ id: createId() });
    s = await db.select().from(settings).get();
  }
  return s!;
}

type SettingsRow = Awaited<ReturnType<typeof getSettings>>;

function buildPrompt(s: SettingsRow, lead: LeadInput) {
  const system = `${s.promptTemplate}

Business: ${s.businessName}
Service Area: ${s.serviceArea}
Services Offered: ${s.services}
Tone: ${s.tone}

You are responding to a lead enquiry. Write a concise, warm, professional reply that:
1. Addresses the customer by name
2. Acknowledges their specific service request
3. Confirms you can help and will follow up
4. Mentions a realistic next step (site visit, quote, call)
5. Keeps it under 150 words

Do NOT include subject lines. Just write the email body text.`;

  const user = `Customer Name: ${lead.name}
Service Requested: ${lead.service}
Message: ${lead.message}${lead.preferredDate ? `\nPreferred Date: ${lead.preferredDate}` : ""}${lead.phone ? `\nPhone: ${lead.phone}` : ""}`;

  return { system, user };
}

async function callOpenAI(s: SettingsRow, lead: LeadInput): Promise<string> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("No OPENAI_API_KEY set");

  const openai = new OpenAI({ apiKey: key });
  const { system, user } = buildPrompt(s, lead);
  const temp = Math.max(0, Math.min(2, parseFloat(s.temperature) || 0.7));

  const completion = await openai.chat.completions.create({
    model: s.aiModel || "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    max_tokens: 300,
    temperature: temp,
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}

async function callGemini(s: SettingsRow, lead: LeadInput): Promise<string> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("No GEMINI_API_KEY set");

  const genAI = new GoogleGenerativeAI(key);
  const { system, user } = buildPrompt(s, lead);
  const temp = Math.max(0, Math.min(2, parseFloat(s.temperature) || 0.7));

  const model = genAI.getGenerativeModel({
    model: s.aiModel || "gemini-2.0-flash",
    systemInstruction: system,
    generationConfig: { temperature: temp, maxOutputTokens: 300 },
  });

  const result = await model.generateContent(user);
  return result.response.text().trim();
}

async function callGroq(s: SettingsRow, lead: LeadInput): Promise<string> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) throw new Error("No GROQ_API_KEY set");

  const groq = new OpenAI({ apiKey: key, baseURL: "https://api.groq.com/openai/v1" });
  const { system, user } = buildPrompt(s, lead);
  const temp = Math.max(0, Math.min(2, parseFloat(s.temperature) || 0.7));

  const completion = await groq.chat.completions.create({
    model: s.aiModel || "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    max_tokens: 300,
    temperature: temp,
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}

async function callOllama(s: SettingsRow, lead: LeadInput): Promise<string> {
  const ollamaURL = process.env.OLLAMA_URL?.trim() || "http://localhost:11434";

  const ollama = new OpenAI({ apiKey: "ollama", baseURL: `${ollamaURL}/v1` });
  const { system, user } = buildPrompt(s, lead);
  const temp = Math.max(0, Math.min(2, parseFloat(s.temperature) || 0.7));

  const completion = await ollama.chat.completions.create({
    model: s.aiModel || "phi3:mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    max_tokens: 300,
    temperature: temp,
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}

export async function generateAIReply(lead: LeadInput): Promise<{ reply: string; category: string }> {
  const category = classifyService(lead.service, lead.message);
  const s = await getSettings();

  try {
    const reply =
      s.aiProvider === "openai"   ? await callOpenAI(s, lead) :
      s.aiProvider === "groq"     ? await callGroq(s, lead) :
      s.aiProvider === "ollama"   ? await callOllama(s, lead) :
                                    await callGemini(s, lead);

    if (!reply) throw new Error("Empty response from AI");
    return { reply, category };
  } catch (err) {
    console.error(`[AI] ${s.aiProvider} failed:`, err instanceof Error ? err.message : err);
    return { reply: generateFallbackReply(lead, s.businessName, category), category };
  }
}

function generateFallbackReply(lead: LeadInput, businessName: string, category: string): string {
  const msgs: Record<string, string> = {
    "ev-charger": "EV charger installation is one of our specialities and we can have a certified installer assess your property.",
    "rewiring":   "Full rewiring is a significant but important job — we'll conduct a thorough survey and provide a detailed quote.",
    "fuse-board": "Fuse board upgrades are essential for safety. We can carry out an inspection and upgrade to a modern consumer unit.",
    "emergency":  "We understand this is urgent. Our emergency callout team is available and will prioritise your job.",
    "lighting":   "Lighting installation and upgrades are something we handle daily — indoors, outdoors, and commercial.",
    "general":    "We'd be happy to help with your electrical needs and will arrange a convenient time to assess the job.",
  };

  return `Hi ${lead.name},

Thank you for reaching out to ${businessName}. We received your enquiry about ${lead.service} and appreciate you getting in touch.

${msgs[category] ?? msgs["general"]}

We'll give you a call to discuss the details and arrange a convenient time for a site visit or free quote.${lead.preferredDate ? ` We've noted your preferred date of ${lead.preferredDate}.` : ""}

Looking forward to helping you.

Kind regards,
${businessName} Team`;
}
