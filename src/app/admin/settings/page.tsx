import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import SettingsPanel from "@/components/SettingsPanel";

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");
  if (session?.value !== "authenticated") {
    redirect("/admin");
  }

  return <SettingsPanel />;
}
