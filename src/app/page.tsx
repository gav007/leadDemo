"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const SERVICES = [
  "Emergency Callout",
  "Rewiring",
  "Fuse Board Upgrade",
  "Lighting Installation",
  "EV Charger Install",
  "Other",
];

export default function HomePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      service: (form.elements.namedItem("service") as HTMLSelectElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      preferredDate: (form.elements.namedItem("preferredDate") as HTMLInputElement).value,
    };

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      router.push("/thanks");
    } else {
      const json = await res.json();
      setError(json.error || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <header className="bg-yellow-400 shadow">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gray-900 text-yellow-400 rounded-lg w-10 h-10 flex items-center justify-center font-bold text-lg">
              NE
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg leading-tight">Northside Electrical Dublin</h1>
              <p className="text-gray-700 text-xs">Certified Electrical Contractors · Dublin</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-gray-900 font-semibold text-sm">01 234 5678</p>
            <p className="text-gray-700 text-xs">Mon–Sat 7am–7pm</p>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-4 py-10 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
          Get a Free Electrical Quote
        </h2>
        <p className="text-gray-300 text-lg mb-8">
          Emergency callouts · Rewiring · EV Chargers · Fuse Boards · Lighting
        </p>

        {/* Services badges */}
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {SERVICES.filter(s => s !== "Other").map((s) => (
            <span key={s} className="bg-yellow-400 text-gray-900 text-xs font-semibold px-3 py-1 rounded-full">
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Form card */}
      <div className="max-w-2xl mx-auto px-4 pb-16">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Send Us Your Enquiry</h3>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  name="name"
                  required
                  type="text"
                  placeholder="e.g. Patrick Murphy"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  name="email"
                  required
                  type="email"
                  placeholder="you@example.ie"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  name="phone"
                  type="tel"
                  placeholder="085 123 4567"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Needed <span className="text-red-500">*</span>
                </label>
                <select
                  name="service"
                  required
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white"
                >
                  <option value="">Select a service...</option>
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tell Us About Your Job <span className="text-red-500">*</span>
              </label>
              <textarea
                name="message"
                required
                rows={4}
                placeholder="Describe the work you need done. The more detail you provide, the more accurate your quote will be."
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preferred Date (optional)
              </label>
              <input
                name="preferredDate"
                type="date"
                min={new Date().toISOString().split("T")[0]}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-bold py-3 px-6 rounded-lg transition-colors text-sm"
            >
              {submitting ? "Submitting..." : "Send Enquiry"}
            </button>

            <p className="text-center text-xs text-gray-400">
              We typically respond within 2 hours during business hours.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
