'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, FolderKanban, Mail, Users, Code2, Briefcase, FileText, FolderOpen, MessageSquare, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/admin/dashboard', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/articles', label: 'Articles', icon: FileText },
  { href: '/admin/categories', label: 'Categories', icon: FolderOpen },
  { href: '/admin/comments', label: 'Comments', icon: MessageSquare },
  { href: '/admin/techstack', label: 'Tech Stack', icon: Code2 },
  { href: '/admin/experience', label: 'Experience', icon: Briefcase },
  { href: '/admin/contacts', label: 'Contacts', icon: Mail },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/site-settings', label: 'Site Settings', icon: Settings },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav className="border-b overflow-x-auto">
      <div className="flex gap-2 md:gap-4 min-w-max">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2 px-3 md:px-4 py-2 md:py-3 border-b-2 transition-colors text-sm md:text-base whitespace-nowrap',
                isActive
                  ? 'border-primary text-primary font-medium'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
