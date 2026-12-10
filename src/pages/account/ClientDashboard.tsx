import { Link } from "@/lib/wouter-compat";
import { CRM_CLIENT_PORTAL_URL } from "@/lib/crm-links";
import { useClientAuth } from "@/hooks/use-client-auth";
import { AuthShell } from "./AuthForm";

export default function ClientDashboard() {
  const { user, isLoading } = useClientAuth();
  if (isLoading) return <AuthShell title="Loading..." subtitle=""><div /></AuthShell>;
  if (!user) return (
    <AuthShell title="Please sign in" subtitle="Sign in to see your dashboard."><a href={CRM_CLIENT_PORTAL_URL} className="font-medium text-primary">Go to sign in →</a></AuthShell>
  );
  return (
    <AuthShell title={`Hi, ${user.name}`} subtitle={user.email}>
      <p className="text-sm text-muted-foreground">Your account is ready. Need anything? Use the chat bubble or our contact page and the team will get back to you.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/contact" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Contact us</Link>
      </div>
    </AuthShell>
  );
}
