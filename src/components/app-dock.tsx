"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Layers3,
  Tag,
  MessageSquare,
  UserRound,
  ShieldCheck,
} from "lucide-react";

const dockItems = [
  { label: "Home", href: "/", match: "/", icon: Home },
  { label: "Services", href: "/services/", match: "/services", icon: Layers3 },
  { label: "Pricing", href: "/pricing/", match: "/pricing", icon: Tag },
  { label: "AI Chat", href: "/chat/", match: "/chat", icon: MessageSquare },
  { label: "Session", href: "/portal/", match: "/portal", icon: UserRound },
  { label: "Admin", href: "/admin/", match: "/admin", icon: ShieldCheck },
] as const;

export function AppDock() {
  const pathname = usePathname() || "/";

  return (
    <nav className="android-dock" aria-label="Quick app bar">
      <div className="android-dock-inner">
        {dockItems.map((item) => {
          const isHome = item.match === "/";
          const active = isHome
            ? pathname === "/"
            : pathname === item.match || pathname.startsWith(`${item.match}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`android-dock-item ${active ? "is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <span className="android-dock-pill" aria-hidden="true">
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span className="android-dock-label">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
