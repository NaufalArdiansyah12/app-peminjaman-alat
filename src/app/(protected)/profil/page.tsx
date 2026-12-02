import { ProfilClient } from "@/components/profil-client";
import { requireSession } from "@/lib/session";

export default async function ProfilPage() {
  const session = await requireSession();
  return <ProfilClient user={session.user} />;
}
