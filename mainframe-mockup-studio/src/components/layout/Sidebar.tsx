import { NavLink } from 'react-router-dom';
import { LayoutGrid, FolderKanban, Heart, User, Boxes } from 'lucide-react';
import { cn } from '@/lib/utils';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/library', label: 'Mockup Library', icon: Boxes },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200 bg-white/60 px-3 py-6 dark:border-neutral-800 dark:bg-neutral-950/60 md:flex">
      <nav className="flex flex-col gap-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800',
                isActive &&
                  'bg-brand-50 text-brand-700 hover:bg-brand-50 dark:bg-brand-950/50 dark:text-brand-300',
              )
            }
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-xl2 bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white shadow-premium">
        <p className="text-sm font-semibold">Go Premium</p>
        <p className="mt-1 text-xs text-brand-100">
          Unlock HD exports & premium mockup templates.
        </p>
      </div>
    </aside>
  );
}
