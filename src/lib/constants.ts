export type LeadStatus =
  | "new"
  | "contacted"
  | "awaiting_reply"
  | "booked"
  | "quoted"
  | "won"
  | "lost";

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  awaiting_reply: "Awaiting Reply",
  booked: "Booked",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

export const STATUS_COLORS: Record<LeadStatus, string> = {
  new: "bg-blue-100 text-blue-800",
  contacted: "bg-yellow-100 text-yellow-800",
  awaiting_reply: "bg-orange-100 text-orange-800",
  booked: "bg-purple-100 text-purple-800",
  quoted: "bg-indigo-100 text-indigo-800",
  won: "bg-green-100 text-green-800",
  lost: "bg-red-100 text-red-800",
};
