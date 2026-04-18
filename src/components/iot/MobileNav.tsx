import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useSupabaseAlerts } from "@/hooks/useSupabaseAlerts";
import { LayoutDashboard, Cpu, ScanLine, Bell, FileText, Globe, Activity } from "lucide-react";

const navItems = [
  { to: "/", label: "Home", icon: LayoutDashboard },
  { to: "/devices", label: "Devices", icon: Cpu },
  { to: "/analysis", label: "Scan", icon: ScanLine },
  { to: "/network", label: "Net", icon: Globe },
  { to: "/alerts", label: "Alerts", icon: Bell },
  { to: "/logs", label: "Logs", icon: Activity },
  { to: "/reports", label: "Reports", icon: FileText },
];

/**
 * Bottom navigation bar for mobile viewports.
 */
export function MobileNav() {
  const location = useLocation();
  const { unreadCount } = useSupabaseAlerts();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-card/95 backdrop-blur-md lg:hidden">
      {navItems.map((item) => {
        const isActive = location.pathname === item.to;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={cn(
              "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
              isActive ? "text-primary" : "text-muted-foreground"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
            {item.label === "Alerts" && unreadCount > 0 && (
              <span className="absolute right-1/4 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-status-critical text-[8px] font-bold text-foreground">
                {unreadCount}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
