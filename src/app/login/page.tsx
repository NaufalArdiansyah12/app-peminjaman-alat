import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { ROLE_HOME_PATH } from "@/lib/permissions";
import { getSession } from "@/lib/session";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(ROLE_HOME_PATH[session.user.role]);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF8F5] px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full bg-[#F95715]/10 blur-3xl"
      />
      <div className="relative z-10 w-full flex justify-center">
        <LoginForm />
      </div>
    </main>
  );
}
