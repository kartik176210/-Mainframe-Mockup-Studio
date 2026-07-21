import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MoreVertical, Pencil, Copy, Trash2, FileImage } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { Dropdown } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useProjects } from '@/hooks/useProjects';
import { formatRelativeTime } from '@/lib/utils';
import type { ProjectDocument } from '@/types';

export default function Projects() {
  const { projects, isLoading, renameProject, duplicateProject, deleteProject } = useProjects();
  const [renaming, setRenaming] = useState<ProjectDocument | null>(null);
  const [newName, setNewName] = useState('');
  const [deleting, setDeleting] = useState<ProjectDocument | null>(null);

  const handleRename = async () => {
    if (!renaming || !newName.trim()) return;
    try {
      await renameProject.mutateAsync({ id: renaming.$id, name: newName.trim() });
      toast.success('Project renamed');
      setRenaming(null);
    } catch {
      toast.error('Could not rename project');
    }
  };

  const handleDuplicate = async (project: ProjectDocument) => {
    try {
      await duplicateProject.mutateAsync(project);
      toast.success('Project duplicated');
    } catch {
      toast.error('Could not duplicate project');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteProject.mutateAsync(deleting);
      toast.success('Project deleted');
      setDeleting(null);
    } catch {
      toast.error('Could not delete project');
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">Your Projects</h1>
      <p className="mt-1 text-neutral-400">Manage, rename, duplicate, or delete your saved mockups.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {isLoading &&
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl2 border border-neutral-200 p-3 dark:border-neutral-800">
              <Skeleton className="mb-3 aspect-square w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}

        {!isLoading && projects.length === 0 && (
          <p className="col-span-full rounded-xl2 border border-dashed border-neutral-200 p-12 text-center text-sm text-neutral-400 dark:border-neutral-700">
            No projects yet. Create one from the mockup library.
          </p>
        )}

        {projects.map((project) => (
          <Card key={project.$id} className="overflow-hidden p-3">
            <Link to={`/editor/${project.$id}`}>
              <div className="mb-3 flex aspect-square items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800">
                {project.thumbnailUrl ? (
                  <img src={project.thumbnailUrl} alt={project.name} className="h-full w-full rounded-lg object-cover" />
                ) : (
                  <FileImage className="h-8 w-8 text-neutral-300" />
                )}
              </div>
            </Link>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{project.name}</p>
                <p className="text-xs text-neutral-400">{formatRelativeTime(project.lastEditedAt)}</p>
              </div>
              <Dropdown
                trigger={
                  <button className="rounded-lg p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                }
                items={[
                  {
                    label: 'Rename',
                    icon: <Pencil className="h-4 w-4" />,
                    onClick: () => {
                      setRenaming(project);
                      setNewName(project.name);
                    },
                  },
                  {
                    label: 'Duplicate',
                    icon: <Copy className="h-4 w-4" />,
                    onClick: () => handleDuplicate(project),
                  },
                  {
                    label: 'Delete',
                    icon: <Trash2 className="h-4 w-4" />,
                    onClick: () => setDeleting(project),
                    danger: true,
                  },
                ]}
              />
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={!!renaming} onClose={() => setRenaming(null)} title="Rename project" size="sm">
        <div className="flex flex-col gap-4">
          <Input value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRenaming(null)}>
              Cancel
            </Button>
            <Button onClick={handleRename} isLoading={renameProject.isPending}>
              Save
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleting} onClose={() => setDeleting(null)} title="Delete project?" size="sm">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-500">
            This will permanently delete &ldquo;{deleting?.name}&rdquo;. This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteProject.isPending}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
