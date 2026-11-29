import DashboardShell from "@/widgets/dashboard-shell/ui/DashboardShell";
import { getServerSession } from "next-auth";
import SessionProvider from "@/app/_providers/SessionProvider";
import { Knock } from "@knocklabs/node";
import { authOption } from "@/shared/config/auth";
import { jwtDecode } from "jwt-decode";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Dashboard",
  description:
    "EventMaster is a comprehensive, user-friendly event management system that streamlines every aspect of event planning and execution."
};

export default async function DashboardLayout({ children }) {
  const session = await getServerSession(authOption);
  if (!session?.user?.token) redirect('/login')

  let userInfo = jwtDecode(session?.user?.token);
  // same env var the server actions use (set in .env, the Dockerfile ARGs and Jenkins)
  const knockClient = new Knock(process.env.KNOCK_SECRET_API_KEY);
  const knockUser = await knockClient.users.identify(userInfo?.sub, {
    name: userInfo?.role,
    email: userInfo?.sub,
  });

  // The root layout already provides <html>, <body>, the font and the (Sonner) toaster.
  return (
    <SessionProvider session={session}>
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}
