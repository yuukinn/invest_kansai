"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FlaskConical, Briefcase, BookOpen, TrendingUp, Activity, Newspaper, Calendar } from "lucide-react";
import { ComponentType } from "react";

const NAV_ITEMS: { href: string; label: string; icon: ComponentType<{ size?: number; className?: string }> }[] = [
  { href: "/", label: "ホーム", icon: BarChart3 },
  { href: "/market", label: "マーケット", icon: Activity },
  { href: "/calendar", label: "指標", icon: Calendar },
  { href: "/news", label: "ニュース", icon: Newspaper },
  { href: "/simulation/stock", label: "シミュレーション", icon: FlaskConical },
  { href: "/portfolio", label: "ポートフォリオ", icon: Briefcase },
  { href: "/learn/glossary", label: "学習", icon: BookOpen },
];

export default function Navigation() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <>
      {/* PC: サイドバー */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-56 flex-col bg-white/80 backdrop-blur-xl border-r border-gray-200/60 p-6 z-30" aria-label="メインナビゲーション">
        <h1 className="text-lg font-bold mb-8 tracking-tight flex items-center gap-2">
          <TrendingUp size={20} className="text-blue-500" />
          関西株アシスト
        </h1>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive(item.href) ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* スマホ: 下部タブバー */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-200/60 z-30 safe-area-bottom" aria-label="メインナビゲーション">
        <ul className="flex justify-around py-2 pb-[env(safe-area-inset-bottom)]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition ${
                    isActive(item.href) ? "text-blue-600 font-medium" : "text-gray-400"
                  }`}
                >
                  <Icon size={22} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
