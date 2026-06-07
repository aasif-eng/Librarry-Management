'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Armchair,
  CalendarCheck,
  Wallet,
  BookOpen,
  Megaphone,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'admin', 'receptionist'] },
  { href: '/students', label: 'Students', icon: Users, roles: ['super_admin', 'admin', 'receptionist'] },
  { href: '/seats', label: 'Seats', icon: Armchair, roles: ['super_admin', 'admin', 'receptionist'] },
  { href: '/attendance', label: 'Attendance', icon: CalendarCheck, roles: ['super_admin', 'admin', 'receptionist'] },
  { href: '/payments', label: 'Payments', icon: Wallet, roles: ['super_admin', 'admin'] },
  { href: '/books', label: 'Books', icon: BookOpen, roles: ['super_admin', 'admin', 'receptionist'] },
  { href: '/notices', label: 'Notices', icon: Megaphone, roles: ['super_admin', 'admin', 'receptionist'] },
  { href: '/settings', label: 'Settings', icon: Settings, roles: ['super_admin', 'admin'] },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SidebarNavProps {
  role?: Role;
  onNavigate?: () => void;
}

export function SidebarNav({ role = 'super_admin', onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-lg">
          📚
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Library MS</p>
          <p className="text-xs text-slate-400">Management Suite</p>
        </div>
      </div>
      <nav className="mt-2 flex-1 space-y-1 px-3">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-md border-l-4 px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'border-indigo-500 bg-slate-800 text-indigo-300'
                  : 'border-transparent text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="px-6 py-4 text-xs text-slate-500">© {new Date().getFullYear()} Library MS</div>
    </div>
  );
}

export function Sidebar({ role }: { role?: Role }) {
  return (
    <aside className="hidden w-64 shrink-0 bg-slate-900 lg:block">
      <div className="sticky top-0 h-screen overflow-y-auto">
        <SidebarNav role={role} />
      </div>
    </aside>
  );
}

export default Sidebar;
