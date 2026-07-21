import { FolderKanban, Download, HardDrive, Sparkles } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentProjects } from '@/components/dashboard/RecentProjects';
import { StatCardSkeleton } from '@/components/ui/Skeleton';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useAuth } from '@/hooks/useAuth';
import { formatBytes } from '@/lib/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboardStats();

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">
        Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋
      </h1>
      <p className="mt-1 text-neutral-400">Here&apos;s what&apos;s happening with your mockups.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard label="Total Projects" value={data?.totalProjects ?? 0} icon={FolderKanban} />
            <StatCard label="Downloads" value={data?.totalDownloads ?? 0} icon={Download} accent="text-emerald-500" />
            <StatCard
              label="Storage Used"
              value={formatBytes(data?.storageUsedBytes ?? 0)}
              icon={HardDrive}
              accent="text-amber-500"
            />
          </>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles className="h-4 w-4 text-brand-500" />
          Recently edited mockups
        </h2>
      </div>
      <div className="mt-4">
        <RecentProjects projects={data?.recentProjects ?? []} />
      </div>
    </div>
  );
}
