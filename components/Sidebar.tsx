'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileText,
  TrendingUp,
  Wallet,
  RefreshCw,
  Bell,
} from 'lucide-react';

const menuItems = [
  { name: '대시보드', href: '/', icon: LayoutDashboard },
  { name: '고객 관리', href: '/customers', icon: Users },
  { name: '수주 관리', href: '/orders', icon: FileText },
  { name: 'ARR 분석', href: '/arr-analysis', icon: TrendingUp },
  { name: '수주잔고', href: '/backlog', icon: Wallet },
  { name: '갱신 현황', href: '/renewals', icon: RefreshCw },
  { name: '알림', href: '/notifications', icon: Bell },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-52 bg-consulting-navy text-white h-screen fixed left-0 top-0 flex flex-col">
      {/* Logo Section */}
      <div className="px-5 py-6 border-b border-consulting-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-white flex items-center justify-center">
            <span className="text-consulting-navy font-bold text-xs">S2W</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight">수주관리</h1>
            <p className="text-xs text-consulting-slate-400 mt-0.5">Strategy Office</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3 py-2 transition-all text-sm tracking-wide ${
                    isActive
                      ? 'bg-white text-consulting-navy font-medium'
                      : 'text-consulting-slate-300 hover:bg-consulting-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-consulting-slate-800">
        <p className="text-xs text-consulting-slate-500">Version 1.0.0</p>
      </div>
    </div>
  );
}
