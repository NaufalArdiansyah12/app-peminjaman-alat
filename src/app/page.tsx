import { redirect } from "next/navigation";
import { ROLE_HOME_PATH } from "@/lib/permissions";
import { getSession } from "@/lib/session";

export default async function HomePage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  redirect(ROLE_HOME_PATH[session.user.role]);
}
