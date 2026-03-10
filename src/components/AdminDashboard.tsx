"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { STATUS_LABELS, STATUS_COLORS, LeadStatus } from "@/lib/constants";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  status: string;
  aiCategory?: string;
  createdAt: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  "ev-charger": "EV Charger",
  "rewiring": "Rewiring",
  "fuse-board": "Fuse Board",
  "emergency": "Emergency",
  "lighting": "Lighting",
  "general": "General",
};

export default function AdminDashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [filter, setFilter] = useState("all");

  async function fetchLeads() {
    const res = await fetch("/api/leads");
    const data = await res.json();
    setLeads(data);
    setLoading(false);
  }

  async function seedDemoData() {
    setSeeding(true);
    await fetch("/api/seed", { method: "POST" });
    await fetchLeads();
    setSeeding(false);
  }

  useEffect(() => {
    fetchLeads();
    const interval = setInterval(fetchLeads, 10000);
    return () => clearInterval(interval);
  }, []);

  const filtered = filter === "all" ? leads : leads.filter((l) => l.status === filter);

  const counts = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
          {(Object.keys(STATUS_LABELS) as LeadStatus[]).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status === filter ? "all" : status)}
              className={`bg-white rounded-xl p-3 text-center shadow-sm border-2 transition-all ${
                filter === status ? "border-yellow-400" : "border-transparent hover:border-gray-200"
              }`}
            >
              <div className="text-2xl font-bold text-gray-900">{counts[status] || 0}</div>
              <div className="text-xs text-gray-500 mt-1">{STATUS_LABELS[status]}</div>
            </button>
          ))}
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lead Dashboard</h1>
            <p className="text-gray-500 text-sm">
              {filter === "all" ? `${leads.length} total leads` : `${filtered.length} ${STATUS_LABELS[filter as LeadStatus]} leads`}
            </p>
          </div>
          <div className="flex gap-2">
            {filter !== "all" && (
              <button
                onClick={() => setFilter("all")}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                Clear filter
              </button>
            )}
            <button
              onClick={seedDemoData}
              disabled={seeding}
              className="bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {seeding ? "Loading..." : "Load Demo Data"}
            </button>
          </div>
        </div>

        {/* Lead list */}
        {loading ? (
          <div className="text-center py-16 text-gray-400">Loading leads...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <p className="text-gray-400 text-lg mb-4">No leads yet</p>
            <p className="text-gray-400 text-sm mb-6">Submit an enquiry from the <Link href="/" className="text-yellow-600 underline">public form</Link>, or load demo data above.</p>
            <button
              onClick={seedDemoData}
              disabled={seeding}
              className="bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-bold px-6 py-2 rounded-lg text-sm transition-colors"
            >
              {seeding ? "Loading..." : "Load Demo Data"}
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Lead</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium hidden md:table-cell">Service</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">Category</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium hidden lg:table-cell">Date</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">{lead.name}</div>
                      <div className="text-gray-400 text-xs">{lead.email}</div>
                    </td>
                    <td className="px-4 py-4 text-gray-600 hidden md:table-cell">
                      <div className="max-w-xs truncate">{lead.service}</div>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell">
                      {lead.aiCategory ? (
                        <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                          {CATEGORY_LABELS[lead.aiCategory] ?? lead.aiCategory}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[lead.status as LeadStatus] ?? "bg-gray-100 text-gray-600"}`}>
                        {STATUS_LABELS[lead.status as LeadStatus] ?? lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-400 text-xs hidden lg:table-cell">
                      {new Date(lead.createdAt).toLocaleDateString("en-IE", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="text-yellow-600 hover:text-yellow-700 font-medium text-xs"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
