import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useSupabaseAlerts } from "@/hooks/useSupabaseAlerts";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Cpu,
  ScanLine,
  Bell,
  FileText,
  ShieldCheck,
  Globe,
  Activity,
  LogOut,
  TrendingUp,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/devices", label: "Devices", icon: Cpu },
  { to: "/analysis", label: "Analysis", icon: ScanLine },
  { to: "/network", label: "Network", icon: Globe },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/logs", label: "Logs", icon: Activity },
  { to: "/intelligence", label: "Intelligence", icon: TrendingUp },
  { to: "/reports", label: "Reports", icon: FileText },
];

/**
 * Sidebar navigation for the IoT Security Analyzer.
 */
export function AppSidebar() {
  const location = useLocation();
  const { unreadCount } = useSupabaseAlerts();
  const { signOut, user } = useAuth();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-sidebar lg:flex">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
        <div className="rounded-lg bg-primary/15 p-1.5">
          <ShieldCheck className="h-5 w-5 text-primary" />
        </div>
        <span className="font-display text-sm font-bold text-foreground">
          IoT Security<span className="text-primary">.</span>
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {item.label === "Alerts" && unreadCount > 0 && (
                <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-status-critical text-[10px] font-bold text-foreground">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-border p-4">
        {user && (
          <p className="mb-2 truncate text-xs text-muted-foreground">{user.email}</p>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
        <p className="mt-2 text-[10px] text-muted-foreground">
          ISO/IEC 27000 · NIST CSF
        </p>
      </div>
    </aside>
  );
}
