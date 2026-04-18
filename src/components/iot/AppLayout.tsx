import { Outlet } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { MobileNav } from "./MobileNav";
import { ShareButton } from "./ShareButton";
import { ShieldCheck } from "lucide-react";

import { useSocketAlerts } from "@/hooks/useSocketAlerts";

/**
 * Main layout wrapper with sidebar (desktop) and bottom nav (mobile).
 * Now includes a top header with the Share button and Real-time Socket Alerts.
 */
export function AppLayout() {
  // 🟢 Initialize Real-time Socket Alerts listener
  useSocketAlerts();

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <AppSidebar />

      {/* Top Header - Global */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:pl-[280px] lg:pr-8">
        <div className="flex items-center gap-2 lg:hidden">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <span className="font-display text-sm font-bold">IoT Security</span>
        </div>
        
        {/* We can add a page-specific title here in the future if needed */}
        <div className="hidden lg:block" />

        <div className="flex items-center gap-4">
          <ShareButton />
        </div>
      </header>

      <main className="pb-20 lg:pl-64 lg:pb-0">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
      
      {/* Mobile Navigation (Bottom) */}
      <MobileNav />
    </div>
  );
}
