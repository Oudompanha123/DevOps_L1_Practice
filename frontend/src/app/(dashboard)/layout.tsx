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
    // Re-check the session every minute. That request goes through /api/auth/session, which renews
    // the 15-minute access token before it expires and saves the new tokens in the cookie (server
    // components can renew a token but cannot save the cookie).
    <SessionProvider session={session} refetchInterval={60}>
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}
