"use client";

import { useEffect, useState } from "react";
import AdminNav from "@/components/AdminNav";

interface Settings {
  id: string;
  businessName: string;
  serviceArea: string;
  services: string;
  promptTemplate: string;
  tone: string;
  aiProvider: string;
  aiModel: string;
  temperature: string;
}

const PROVIDER_MODELS: Record<string, { label: string; badge?: string; models: { value: string; label: string }[] }> = {
  gemini: {
    label: "Google Gemini",
    models: [
      { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash (fast, recommended)" },
      { value: "gemini-2.0-flash-lite", label: "Gemini 2.0 Flash Lite (cheapest)" },
      { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro (most capable)" },
      { value: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
    ],
  },
  openai: {
    label: "OpenAI",
    models: [
      { value: "gpt-4o-mini", label: "GPT-4o Mini (fast, cheap)" },
      { value: "gpt-4o", label: "GPT-4o (most capable)" },
      { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo (legacy)" },
    ],
  },
  groq: {
    label: "Groq",
    badge: "Free",
    models: [
      { value: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant (fast, free)" },
      { value: "llama-3.3-70b-versatile", label: "Llama 3.3 70B Versatile (best quality)" },
      { value: "mixtral-8x7b-32768", label: "Mixtral 8x7B (long context)" },
      { value: "gemma2-9b-it", label: "Gemma 2 9B (Google, free)" },
    ],
  },
  ollama: {
    label: "Ollama",
    badge: "Local",
    models: [
      { value: "phi3:mini", label: "Phi-3 Mini 3.8B (Microsoft, recommended)" },
      { value: "llama3.2:3b", label: "Llama 3.2 3B (Meta, very fast)" },
      { value: "gemma2:2b", label: "Gemma 2 2B (Google, lightest)" },
      { value: "mistral:7b-instruct-q4_0", label: "Mistral 7B Q4 (good quality)" },
      { value: "llama3.2:1b", label: "Llama 3.2 1B (smallest, fastest)" },
    ],
  },
};

export default function SettingsPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => { setSettings(data); setLoading(false); });
  }, []);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTestResult(null);
    setTimeout(() => setSaved(false), 3000);
  }

  async function handleTestAI() {
    if (!settings) return;
    setTesting(true);
    setTestResult(null);

    // Save first so the test uses current settings
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Customer",
        email: "test@test.ie",
        service: "EV Charger Install",
        message: "I need an EV charger installed. Just testing the AI connection.",
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setTestResult({
        ok: true,
        message: data.aiReply
          ? `AI reply generated successfully using ${settings.aiProvider.toUpperCase()} (${settings.aiModel})`
          : "Lead saved but no AI reply — check your API key",
      });
    } else {
      setTestResult({ ok: false, message: "Request failed. Check server logs." });
    }
    setTesting(false);
  }

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNav />
        <div className="text-center py-16 text-gray-400">Loading settings...</div>
      </div>
    );
  }

  const providerInfo = PROVIDER_MODELS[settings.aiProvider];
  const temp = parseFloat(settings.temperature) || 0.7;

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 text-sm">Configure your business profile and AI settings.</p>
        </div>

        {saved && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm mb-6">
            Settings saved successfully.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Business info */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-bold text-gray-900 mb-4">Business Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={settings.businessName}
                  onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Area</label>
                <input
                  type="text"
                  value={settings.serviceArea}
                  onChange={(e) => setSettings({ ...settings, serviceArea: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Services Offered
                  <span className="text-gray-400 font-normal ml-1">(comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={settings.services}
                  onChange={(e) => setSettings({ ...settings, services: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>
          </div>

          {/* AI Provider */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-bold text-gray-900 mb-1">AI Provider</h2>
            <p className="text-gray-400 text-xs mb-4">Choose which AI service generates lead replies.</p>

            <div className="space-y-4">
              {/* Provider toggle */}
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(PROVIDER_MODELS).map(([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      const defaultModel = info.models[0].value;
                      setSettings({ ...settings, aiProvider: key, aiModel: defaultModel });
                    }}
                    className={`flex items-center justify-between py-2.5 px-4 rounded-lg border-2 text-sm font-medium transition-all ${
                      settings.aiProvider === key
                        ? "border-yellow-400 bg-yellow-50 text-gray-900"
                        : "border-gray-200 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    <span>{info.label}</span>
                    {info.badge && (
                      <span className={`ml-2 text-xs font-bold px-1.5 py-0.5 rounded ${
                        info.badge === "Free"
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-100 text-blue-700"
                      }`}>
                        {info.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Ollama info banner */}
              {settings.aiProvider === "ollama" && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-xs text-blue-800 space-y-1">
                  <p className="font-semibold">Ollama runs models locally on your machine.</p>
                  <p>1. Install from <span className="font-mono">ollama.com</span></p>
                  <p>2. Pull a model: <span className="font-mono bg-blue-100 px-1 rounded">ollama pull phi3:mini</span></p>
                  <p>3. Ollama starts automatically — no API key needed.</p>
                </div>
              )}

              {/* Groq info banner */}
              {settings.aiProvider === "groq" && (
                <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-xs text-green-800 space-y-1">
                  <p className="font-semibold">Groq is free with generous rate limits.</p>
                  <p>Get a free key at <span className="font-mono">console.groq.com</span> and add <span className="font-mono bg-green-100 px-1 rounded">GROQ_API_KEY</span> to your <span className="font-mono">.env</span></p>
                </div>
              )}

              {/* Model select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                <select
                  value={settings.aiModel}
                  onChange={(e) => setSettings({ ...settings, aiModel: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white"
                >
                  {providerInfo?.models.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>

              {/* Temperature slider */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-sm font-medium text-gray-700">Temperature</label>
                  <span className="text-sm font-mono font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">
                    {temp.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setSettings({ ...settings, temperature: e.target.value })}
                  className="w-full accent-yellow-400"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0.0 — Precise / deterministic</span>
                  <span>1.0 — Balanced</span>
                  <span>2.0 — Creative / varied</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Prompt */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-bold text-gray-900 mb-1">Prompt Configuration</h2>
            <p className="text-gray-400 text-xs mb-4">Controls how the AI writes responses.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Response Tone</label>
                <select
                  value={settings.tone}
                  onChange={(e) => setSettings({ ...settings, tone: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white"
                >
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                  <option value="formal">Formal</option>
                  <option value="casual">Casual</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt Template</label>
                <textarea
                  value={settings.promptTemplate}
                  onChange={(e) => setSettings({ ...settings, promptTemplate: e.target.value })}
                  rows={5}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none font-mono"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Business name, area, services, and tone are appended automatically.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={handleTestAI}
              disabled={testing || saving}
              className="bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-lg text-sm transition-colors"
            >
              {testing ? "Testing..." : "Test AI Connection"}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-bold px-6 py-2.5 rounded-lg text-sm transition-colors"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>

        {/* Test result */}
        {testResult && (
          <div className={`mt-4 rounded-lg px-4 py-3 text-sm border ${
            testResult.ok
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}>
            <span className="font-medium">{testResult.ok ? "Connected" : "Error"}:</span> {testResult.message}
          </div>
        )}

        {/* API key status */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-bold text-gray-900 mb-3">API Key Status</h2>
          <div className="space-y-2">
            {[
              { label: "Gemini", env: "GEMINI_API_KEY" },
              { label: "OpenAI", env: "OPENAI_API_KEY" },
              { label: "Groq (free)", env: "GROQ_API_KEY" },
            ].map(({ label, env }) => (
              <div key={env} className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 rounded-full bg-gray-300" />
                {label} — set <code className="bg-gray-100 px-1 rounded">{env}</code> in your <code className="bg-gray-100 px-1 rounded">.env</code>
              </div>
            ))}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-2 h-2 rounded-full bg-blue-300" />
              Ollama — no key needed, just install &amp; run locally
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Currently active: <strong>{settings.aiProvider === "gemini" ? "Google Gemini" : "OpenAI"}</strong> / {settings.aiModel}
          </p>
        </div>
      </main>
    </div>
  );
}
