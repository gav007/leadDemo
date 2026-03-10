import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LeadDetail from "@/components/LeadDetail";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");
  if (session?.value !== "authenticated") {
    redirect("/admin");
  }

  const { id } = await params;
  return <LeadDetail leadId={id} />;
}
