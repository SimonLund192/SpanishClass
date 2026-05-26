"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  CreditCard,
  MessageCircle,
  BarChart2,
  LogOut,
} from "lucide-react";
import { logout } from "@/lib/auth";

const NAV_ITEMS = [
  { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard" },
  { href: "/lessons",      icon: BookOpen,         label: "Lessons" },
  { href: "/flashcards",   icon: CreditCard,       label: "Flashcards" },
  { href: "/conversation", icon: MessageCircle,    label: "Conversation" },
  { href: "/progress",     icon: BarChart2,        label: "Progress" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      className="flex flex-col items-center py-4 gap-2 shrink-0"
      style={{
        width: 60,
        background: "var(--card)",
        borderRight: "1px solid var(--border)",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-center rounded-xl text-white font-extrabold text-sm mb-3"
        style={{
          width: 36,
          height: 36,
          background: "linear-gradient(135deg, #6c63ff, #9c88ff)",
        }}
      >
        ES
      </div>

      {/* Nav icons */}
      <div className="flex flex-col gap-1 flex-1">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              title={label}
              className="flex items-center justify-center rounded-xl transition-colors"
              style={{
                width: 40,
                height: 40,
                background: active ? "var(--primary-dim)" : "transparent",
                border: active ? "1px solid var(--primary-border)" : "1px solid transparent",
                color: active ? "var(--primary)" : "var(--text-dim)",
              }}
            >
              <Icon size={18} />
            </Link>
          );
        })}
      </div>

      {/* Logout */}
      <button
        onClick={logout}
        title="Log out"
        className="flex items-center justify-center rounded-xl transition-colors"
        style={{
          width: 40,
          height: 40,
          color: "var(--text-dim)",
          border: "1px solid transparent",
        }}
      >
        <LogOut size={16} />
      </button>
    </nav>
  );
}
