import { Link } from 'react-router-dom';
import { FileImage } from 'lucide-react';
import type { ProjectDocument } from '@/types';
import { Card } from '@/components/ui/Card';
import { formatRelativeTime } from '@/lib/utils';

export function RecentProjects({ projects }: { projects: ProjectDocument[] }) {
  if (projects.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-neutral-400">
        No projects yet. Head to the mockup library to create your first one.
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {projects.map((project) => (
        <Link key={project.$id} to={`/editor/${project.$id}`}>
          <Card className="overflow-hidden p-2">
            <div className="mb-2 flex aspect-square items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800">
              {project.thumbnailUrl ? (
                <img
                  src={project.thumbnailUrl}
                  alt={project.name}
                  className="h-full w-full rounded-lg object-cover"
                />
              ) : (
                <FileImage className="h-6 w-6 text-neutral-300" />
              )}
            </div>
            <p className="truncate px-1 text-xs font-medium">{project.name}</p>
            <p className="truncate px-1 text-[11px] text-neutral-400">
              {formatRelativeTime(project.lastEditedAt)}
            </p>
          </Card>
        </Link>
      ))}
    </div>
  );
}
