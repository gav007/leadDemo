"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import AuditLog from "@/components/AuditLog";
import { STATUS_LABELS, STATUS_COLORS, LeadStatus } from "@/lib/constants";

interface AuditEvent {
  id: string;
  eventType: string;
  eventMessage: string;
  createdAt: string;
}

interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  preferredDate?: string;
  status: string;
  aiReply?: string;
  aiCategory?: string;
  createdAt: string;
  updatedAt: string;
  auditEvents: AuditEvent[];
}

const CATEGORY_LABELS: Record<string, string> = {
  "ev-charger": "EV Charger",
  "rewiring": "Rewiring",
  "fuse-board": "Fuse Board",
  "emergency": "Emergency",
  "lighting": "Lighting",
  "general": "General",
};

export default function LeadDetail({ leadId }: { leadId: string }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingReply, setEditingReply] = useState(false);
  const [replyDraft, setReplyDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusChanging, setStatusChanging] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  async function fetchLead() {
    const res = await fetch(`/api/leads/${leadId}`);
    const data = await res.json();
    setLead(data);
    setReplyDraft(data.aiReply ?? "");
    setLoading(false);
  }

  useEffect(() => {
    fetchLead();
  }, [leadId]);

  function showSuccess(msg: string) {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  }

  async function handleSaveReply() {
    setSaving(true);
    await fetch(`/api/leads/${leadId}/reply`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: replyDraft }),
    });
    setEditingReply(false);
    setSaving(false);
    showSuccess("Reply saved successfully");
    await fetchLead();
  }

  async function handleStatusChange(newStatus: LeadStatus) {
    setStatusChanging(true);
    await fetch(`/api/leads/${leadId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setStatusChanging(false);
    showSuccess(`Status updated to "${STATUS_LABELS[newStatus]}"`);
    await fetchLead();
  }

  async function handleFollowUp() {
    await fetch(`/api/leads/${leadId}/reply`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followUp: true }),
    });
    showSuccess("Follow-up triggered — status set to Contacted");
    await fetchLead();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNav />
        <div className="text-center py-16 text-gray-400">Loading lead...</div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNav />
        <div className="text-center py-16 text-gray-400">Lead not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/admin" className="hover:text-gray-700">Dashboard</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{lead.name}</span>
        </div>

        {/* Success banner */}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm mb-6">
            {successMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Lead info + AI Reply */}
          <div className="lg:col-span-2 space-y-6">
            {/* Lead info card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{lead.name}</h1>
                  <p className="text-gray-500 text-sm">{lead.email}{lead.phone ? ` · ${lead.phone}` : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  {lead.aiCategory && (
                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                      {CATEGORY_LABELS[lead.aiCategory] ?? lead.aiCategory}
                    </span>
                  )}
                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${STATUS_COLORS[lead.status as LeadStatus] ?? "bg-gray-100 text-gray-600"}`}>
                    {STATUS_LABELS[lead.status as LeadStatus] ?? lead.status}
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex gap-2">
                  <span className="text-gray-400 w-28 shrink-0">Service</span>
                  <span className="text-gray-900 font-medium">{lead.service}</span>
                </div>
                {lead.preferredDate && (
                  <div className="flex gap-2">
                    <span className="text-gray-400 w-28 shrink-0">Preferred Date</span>
                    <span className="text-gray-900">{lead.preferredDate}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <span className="text-gray-400 w-28 shrink-0">Received</span>
                  <span className="text-gray-900">
                    {new Date(lead.createdAt).toLocaleString("en-IE", {
                      day: "numeric", month: "long", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">Customer Message</p>
                <p className="text-gray-700 text-sm whitespace-pre-wrap bg-gray-50 rounded-lg px-4 py-3">
                  {lead.message}
                </p>
              </div>
            </div>

            {/* AI Reply card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">AI Draft Reply</h2>
                {!editingReply && (
                  <button
                    onClick={() => setEditingReply(true)}
                    className="text-sm text-yellow-600 hover:text-yellow-700 font-medium"
                  >
                    Edit Reply
                  </button>
                )}
              </div>

              {lead.aiReply ? (
                editingReply ? (
                  <div>
                    <textarea
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      rows={10}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none font-mono"
                    />
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={handleSaveReply}
                        disabled={saving}
                        className="bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        onClick={() => { setEditingReply(false); setReplyDraft(lead.aiReply ?? ""); }}
                        className="text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg text-sm border border-gray-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-4">
                    <p className="text-gray-700 text-sm whitespace-pre-wrap">{lead.aiReply}</p>
                  </div>
                )
              ) : (
                <div className="bg-gray-50 rounded-lg p-6 text-center text-gray-400 text-sm">
                  No AI reply generated yet.
                </div>
              )}
            </div>
          </div>

          {/* Right column: Actions + Audit */}
          <div className="space-y-6">
            {/* Actions card */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="font-bold text-gray-900 mb-4">Actions</h2>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Update Status</p>
                  <div className="flex flex-col gap-1.5">
                    {(Object.keys(STATUS_LABELS) as LeadStatus[]).map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(status)}
                        disabled={lead.status === status || statusChanging}
                        className={`text-left text-sm px-3 py-2 rounded-lg border transition-all ${
                          lead.status === status
                            ? "bg-gray-900 text-white border-gray-900 cursor-default"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 disabled:opacity-50"
                        }`}
                      >
                        {lead.status === status && <span className="mr-1">✓</span>}
                        {STATUS_LABELS[status]}
                      </button>
                    ))}
                  </div>
                </div>

                <hr className="border-gray-100" />

                <button
                  onClick={handleFollowUp}
                  className="w-full bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
                >
                  Trigger Follow-Up
                </button>
              </div>
            </div>

            {/* Audit log */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="font-bold text-gray-900 mb-4">Audit Trail</h2>
              <AuditLog events={lead.auditEvents} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
