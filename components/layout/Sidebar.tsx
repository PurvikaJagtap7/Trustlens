"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthContext } from "@/providers/Providers";
import { useSavedSellers } from "@/hooks/useSavedSellers";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/watchlist", label: "Watchlist", icon: "⭐" },
  { href: "/compare", label: "Compare", icon: "⚖️" },
  { href: "/dashboard?tab=analytics", label: "Analytics", icon: "📊" },
  { href: "/dashboard?tab=alerts", label: "Alerts", icon: "🔔" },
  { href: "/dashboard?tab=personalize", label: "Settings", icon: "⚙️" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuthContext();
  const { sellers } = useSavedSellers(user?.uid ?? null);
  const alertCount = sellers.reduce(
    (acc, s) => acc + (s.scoreResult?.spikeEvents?.length ?? 0),
    0
  );

  return (
    <aside
      className={cn(
        "border-r border-border bg-card flex flex-col transition-[width] duration-200",
        collapsed ? "w-[60px]" : "w-[240px]"
      )}
    >
      <div className="flex h-14 items-center justify-between px-3 border-b border-border">
        {!collapsed && <span className="font-semibold text-sm">Menu</span>}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="p-2 rounded-md hover:bg-muted"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg
            className={cn("h-5 w-5 transition-transform", collapsed && "rotate-180")}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 7l-7-7 7-7" />
          </svg>
        </button>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {items.map(({ href, label, icon }) => {
          const isAlerts = label === "Alerts";
          const isActive =
            pathname === href ||
            (pathname === "/dashboard" && href.startsWith("/dashboard") && !href.includes("tab=")) ||
            (pathname === "/dashboard" && href.includes("tab=") && typeof window !== "undefined" &&
              new URLSearchParams(window.location.search).get("tab") === href.split("tab=")[1]);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive ? "bg-accent/15 text-accent" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span className="text-lg shrink-0">{icon}</span>
              {!collapsed && (
                <>
                  <span className="flex-1">{label}</span>
                  {isAlerts && alertCount > 0 && (
                    <span className="rounded-full bg-red-500/90 text-white text-xs px-1.5 py-0.5 min-w-[20px] text-center">
                      {alertCount}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-border space-y-2">
        {user && !collapsed && (
          <>
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.photoURL ?? undefined} />
                <AvatarFallback>{(user.displayName ?? "U").slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{user.displayName ?? "User"}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              Extension Connected
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
