import { Undo2, Redo2, Save, Download, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

interface ToolbarProps {
  projectName: string;
  onRename: (name: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSave: () => void;
  isSaving: boolean;
  onExport: (format: 'png' | 'jpg', hd: boolean) => void;
}

export function Toolbar({
  projectName,
  onRename,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onSave,
  isSaving,
  onExport,
}: ToolbarProps) {
  const navigate = useNavigate();

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Button variant="ghost" size="icon" onClick={() => navigate('/projects')} title="Back">
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <input
        value={projectName}
        onChange={(e) => onRename(e.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-lg font-semibold outline-none hover:border-neutral-200 focus:border-brand-300 dark:hover:border-neutral-700"
      />

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>

      <Button variant="secondary" onClick={onSave} isLoading={isSaving}>
        <Save className="h-4 w-4" />
        Save
      </Button>

      <div className="flex items-center gap-1">
        <Button variant="outline" onClick={() => onExport('png', false)}>
          <Download className="h-4 w-4" />
          PNG
        </Button>
        <Button variant="outline" onClick={() => onExport('png', true)}>
          HD PNG
        </Button>
        <Button variant="outline" onClick={() => onExport('jpg', false)}>
          JPG
        </Button>
      </div>
    </div>
  );
}
