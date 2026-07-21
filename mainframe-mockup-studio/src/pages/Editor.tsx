import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { nanoid } from 'nanoid';
import type Konva from 'konva';
import { Toolbar } from '@/components/editor/Toolbar';
import { EditorCanvas } from '@/components/editor/EditorCanvas';
import { LayerPanel } from '@/components/editor/LayerPanel';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import { ArtworkUploader } from '@/components/editor/ArtworkUploader';
import { ZoomControls } from '@/components/editor/ZoomControls';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { useAuth } from '@/hooks/useAuth';
import { useProject, useProjects } from '@/hooks/useProjects';
import { getMockupById } from '@/data/mockupCatalog';
import { APPWRITE, ID, Permission, Role, storageService, databases } from '@/lib/appwrite';
import type { ArtworkLayer } from '@/types';
import { downloadDataUrl, clamp } from '@/lib/utils';
import { logActivity } from '@/hooks/useActivityLog';

function createLayer(imageFileId: string, imageUrl: string, name: string, zIndex: number): ArtworkLayer {
  return {
    id: nanoid(8),
    name,
    imageFileId,
    imageUrl,
    locked: false,
    visible: true,
    zIndex,
    type: 'image',
    transform: { x: 300, y: 380, width: 200, height: 200, rotation: 0, opacity: 1, flipX: false, flipY: false },
  };
}

export default function Editor() {
  const { projectId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isNew = projectId === 'new' || !projectId;
  const mockupIdFromQuery = searchParams.get('mockupId');
  const variantIdFromQuery = searchParams.get('variantId');

  const { data: existingProject, isLoading: isLoadingProject } = useProject(isNew ? undefined : projectId);
  const { createProject, saveProject } = useProjects();

  const [resolvedProjectId, setResolvedProjectId] = useState<string | null>(isNew ? null : projectId ?? null);
  const [projectName, setProjectName] = useState('Untitled Project');
  const [mockupId, setMockupId] = useState<string | null>(mockupIdFromQuery);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(variantIdFromQuery);
  const [zoom, setZoom] = useState(0.7);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const stageRef = useRef<Konva.Stage>(null);

  const { state: layers, set: setLayers, undo, redo, canUndo, canRedo, reset: resetLayers } = useUndoRedo<
    ArtworkLayer[]
  >([]);

  // Keep latest layers to avoid stale closures during async uploads.
  const layersRef = useRef<ArtworkLayer[]>(layers);
  useEffect(() => {
    layersRef.current = layers;
  }, [layers]);

  // Bootstrap: create a new project immediately so uploads have a project to belong to.
  // Guard against duplicate create attempts that can occur on re-renders/refetches.
  const didCreateProjectRef = useRef(false);

  useEffect(() => {
    if (!isNew || !user || resolvedProjectId || !mockupId) return;
    if (didCreateProjectRef.current) return;
    didCreateProjectRef.current = true;

    const mockup = getMockupById(mockupId);
    if (!mockup) {
      toast.error('Unknown mockup template');
      navigate('/library');
      return;
    }

    createProject
      .mutateAsync({ name: `${mockup.name} Project`, mockupId: mockup.$id, mockupCategory: mockup.category })
      .then((doc) => {
        setResolvedProjectId(doc.$id);
        setProjectName(doc.name);
        navigate(`/editor/${doc.$id}`, { replace: true });
      })
      .catch(() => {
        // allow retry only if we never got a resolved project id
        didCreateProjectRef.current = false;
        toast.error('Could not create project');
      });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew, user, mockupId, resolvedProjectId]);

  const didHydrateRef = useRef(false);

  // Load existing project (hydrate only once to avoid overwriting in-progress local blob previews)
  useEffect(() => {
    if (didHydrateRef.current) return;
    if (isNew || !existingProject) return;

    didHydrateRef.current = true;

    setResolvedProjectId(existingProject.$id);
    setProjectName(existingProject.name);
    setMockupId(existingProject.mockupId);

    try {
      const parsed = JSON.parse(existingProject.layersJson) as ArtworkLayer[];

      // Backward-compat normalization for older projects where `type` might be missing
      const normalized = parsed.map((layer) => {
        const type =
          layer.type ??
          (layer.textContent && layer.textContent.trim().length > 0
            ? ('text' as const)
            : ('image' as const));

        // On reload: if we have an imageFileId but missing imageUrl, derive it.
        const imageUrl =
          type === 'image' && (!layer.imageUrl || layer.imageUrl.trim().length === 0) && layer.imageFileId
            ? storageService.getFileView(APPWRITE.buckets.artwork, layer.imageFileId)
            : layer.imageUrl;

        return {
          ...layer,
          type,
          imageUrl,
        };
      });

      resetLayers(normalized);
    } catch {
      resetLayers([]);
    }
  }, [isNew, existingProject, resetLayers]);

  const baseMockup = useMemo(() => (mockupId ? getMockupById(mockupId) : undefined), [mockupId]);

  useEffect(() => {
    if (!baseMockup) return;
    const fallbackVariant = baseMockup.defaultVariantId ?? baseMockup.variants?.[0]?.id ?? null;
    if (variantIdFromQuery) {
      setSelectedVariantId(variantIdFromQuery);
    } else if (!selectedVariantId || !baseMockup.variants?.some((variant) => variant.id === selectedVariantId)) {
      setSelectedVariantId(fallbackVariant);
    }
  }, [baseMockup, selectedVariantId, variantIdFromQuery]);

  const activeMockup = useMemo(() => {
    if (!baseMockup) return undefined;
    const variant = baseMockup.variants?.find((item) => item.id === selectedVariantId);
    return {
      ...baseMockup,
      previewSrc: variant?.previewSrc ?? baseMockup.previewSrc,
    };
  }, [baseMockup, selectedVariantId]);

  const selectedLayer = layers.find((l) => l.id === selectedLayerId);

  const handleUploadArtwork = useCallback(
    async (file: File) => {
      const previewUrl = URL.createObjectURL(file);

      // Build layer based on current layers length, but don’t later overwrite via stale `layers`.
      const newLayer = createLayer('', previewUrl, file.name, layers.length);

      // Keep blob URL immediately so the canvas never goes blank during upload.
      setLayers([...layersRef.current, newLayer], true as any);

      setSelectedLayerId(newLayer.id);
      toast.success('Artwork added');

      if (!user) return;

      void (async () => {
        try {
          const uploaded = await storageService.uploadFile(APPWRITE.buckets.artwork, file, [
            Permission.read(Role.any()),
            Permission.delete(Role.user(user.$id)),
          ]);

          try {
            await databases.createDocument(
              APPWRITE.databaseId,
              APPWRITE.collections.images,
              ID.unique(),
              {
                ownerId: user.$id,
                fileId: uploaded.$id,
                fileName: file.name,
                mimeType: file.type,
                width: 0,
                height: 0,
                sizeBytes: file.size,
              },
              [Permission.read(Role.user(user.$id)), Permission.delete(Role.user(user.$id))],
            );
          } catch (error) {
            console.warn('Image metadata sync failed, continuing with local preview', error);
          }

          // IMPORTANT: don’t swap `imageUrl` to stable URL inside the editor.
          // ONLY set imageFileId. Use latest layers ref to avoid async stale overwrites.
          const currentLayers = layersRef.current;
          setLayers(
            currentLayers.map((layer) => (layer.id === newLayer.id ? { ...layer, imageFileId: uploaded.$id } : layer)),
          );
        } catch (error) {
          console.warn('Appwrite upload failed, using local preview', error);
        }
      })();
    },
    [user, setLayers],
  );

  const handleChangeLayer = useCallback(
    (id: string, transform: Partial<ArtworkLayer['transform']>, recordHistory = true) => {
      const next = layers.map((l) => (l.id === id ? { ...l, transform: { ...l.transform, ...transform } } : l));
      setLayers(next, recordHistory);
    },
    [layers, setLayers],
  );

  const handleToggleVisibility = (id: string) => {
    setLayers(layers.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)));
  };
  const handleToggleLock = (id: string) => {
    setLayers(layers.map((l) => (l.id === id ? { ...l, locked: !l.locked } : l)));
  };
  const handleRenameLayer = (id: string, name: string) => {
    setLayers(layers.map((l) => (l.id === id ? { ...l, name } : l)));
  };
  const handleReplaceLayerImage = useCallback(
    (id: string, file: File) => {
      const previewUrl = URL.createObjectURL(file);
      setLayers(layers.map((l) => (l.id === id ? { ...l, imageUrl: previewUrl, imageFileId: `local-${Date.now()}`, type: 'image' as const } : l)));
      toast.success('Image replaced');
    },
    [layers, setLayers],
  );
  const handleAddTextLayer = useCallback(() => {
    const newLayer: ArtworkLayer = {
      id: nanoid(8),
      name: 'New Text',
      imageFileId: '',
      imageUrl: '',
      transform: { x: 300, y: 240, width: 220, height: 80, rotation: 0, opacity: 1, flipX: false, flipY: false },
      locked: false,
      visible: true,
      zIndex: layers.length,
      type: 'text',
      textContent: 'Your text here',
      fill: '#111111',
      fontSize: 32,
    };
    setLayers([...layers, newLayer], true as any);
    setSelectedLayerId(newLayer.id);
    toast.success('Text layer added');
  }, [layers, setLayers]);
  const handleChangeTextLayer = (
    id: string,
    updates: Partial<Pick<ArtworkLayer, 'textContent' | 'fill' | 'fontSize'>>,
  ) => {
    const next: ArtworkLayer[] = layers.map((layer) => (layer.id === id ? { ...layer, ...updates } : layer));
    setLayers(next, true as any);
  };
  const handleReorderLayer = (id: string, direction: 'front' | 'back') => {
    const next = [...layers].sort((a, b) => a.zIndex - b.zIndex);
    const index = next.findIndex((layer) => layer.id === id);
    if (index === -1) return;

    const target = next[index];
    if (direction === 'front') {
      const nextIndex = Math.min(index + 1, next.length - 1);
      if (nextIndex === index) return;
      const swap = next[nextIndex];
      const reordered = next.map((layer) => {
        if (layer.id === target.id) return { ...layer, zIndex: swap.zIndex };
        if (layer.id === swap.id) return { ...layer, zIndex: target.zIndex };
        return layer;
      });
      setLayers(reordered);
      return;
    }

    const previousIndex = Math.max(index - 1, 0);
    if (previousIndex === index) return;
    const swap = next[previousIndex];
    const reordered = next.map((layer) => {
      if (layer.id === target.id) return { ...layer, zIndex: swap.zIndex };
      if (layer.id === swap.id) return { ...layer, zIndex: target.zIndex };
      return layer;
    });
    setLayers(reordered);
  };
  const handleCenterLayer = (id: string) => {
    const layer = layers.find((item) => item.id === id);
    if (!layer || !activeMockup) return;
    const centerX = activeMockup.printableArea.x + activeMockup.printableArea.width / 2 - layer.transform.width / 2;
    const centerY = activeMockup.printableArea.y + activeMockup.printableArea.height / 2 - layer.transform.height / 2;
    handleChangeLayer(id, { x: centerX, y: centerY });
  };
  const handleResetLayerSize = (id: string) => {
    handleChangeLayer(id, { width: 200, height: 200 });
  };
  const handleDuplicateLayer = (id: string) => {
    const layer = layers.find((l) => l.id === id);
    if (!layer) return;
    const copy: ArtworkLayer = {
      ...layer,
      id: nanoid(8),
      name: `${layer.name} (Copy)`,
      zIndex: layers.length,
      transform: { ...layer.transform, x: layer.transform.x + 20, y: layer.transform.y + 20 },
    };
    setLayers([...layers, copy]);
    setSelectedLayerId(copy.id);
  };
  const handleDeleteLayer = (id: string) => {
    setLayers(layers.filter((l) => l.id !== id));
    if (selectedLayerId === id) setSelectedLayerId(null);
  };

  const handleSave = useCallback(async () => {
    if (!resolvedProjectId) return;
    setIsSaving(true);
    try {
      let thumbnailFileId: string | undefined;
      let thumbnailUrl: string | undefined;

      if (stageRef.current && user) {
        const dataUrl = stageRef.current.toDataURL({ pixelRatio: 0.3, mimeType: 'image/png' });
        const blob = await (await fetch(dataUrl)).blob();
        const thumbFile = new File([blob], `${resolvedProjectId}-thumb.png`, { type: 'image/png' });
        const uploaded = await storageService.uploadFile(APPWRITE.buckets.thumbnails, thumbFile, [
          Permission.read(Role.any()),
          Permission.delete(Role.user(user.$id)),
        ]);
        thumbnailFileId = uploaded.$id;
        thumbnailUrl = storageService.getFileView(APPWRITE.buckets.thumbnails, uploaded.$id);
      }

      await saveProject.mutateAsync({
        id: resolvedProjectId,
        layersJson: JSON.stringify(layers),
        thumbnailFileId,
        thumbnailUrl,
      });
      toast.success('Project saved');
    } catch {
      toast.error('Could not save project');
    } finally {
      setIsSaving(false);
    }
  }, [resolvedProjectId, layers, saveProject, user]);

  // Auto-save every 30s if there are layers
  useEffect(() => {
    if (!resolvedProjectId || layers.length === 0) return;
    const interval = setInterval(() => {
      handleSave();
    }, 30000);
    return () => clearInterval(interval);
  }, [resolvedProjectId, layers.length, handleSave]);

  const handleExport = useCallback(
    async (format: 'png' | 'jpg', hd: boolean) => {
      if (!stageRef.current || !user) return;
      const pixelRatio = hd ? 4 : 2;
      const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
      const dataUrl = stageRef.current.toDataURL({ pixelRatio, mimeType, quality: 0.95 });
      downloadDataUrl(dataUrl, `${projectName || 'mockup'}.${format}`);

      try {
        await databases.createDocument(
          APPWRITE.databaseId,
          APPWRITE.collections.downloads,
          ID.unique(),
          {
            ownerId: user.$id,
            projectId: resolvedProjectId ?? '',
            format,
            resolution: hd ? 'hd' : 'standard',
            transparent: format === 'png',
          },
          [Permission.read(Role.user(user.$id))],
        );
        await logActivity(user.$id, 'mockup_downloaded', { format, hd });
      } catch {
        // Non-blocking: export already succeeded client-side even if logging fails.
      }
    },
    [projectName, resolvedProjectId, user],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const meta = e.ctrlKey || e.metaKey;
      if (meta && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (meta && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        const el = document.activeElement as HTMLElement | null;
        const tag = el?.tagName?.toUpperCase?.() ?? '';
        const isTyping =
          tag === 'INPUT' || tag === 'TEXTAREA' || (el?.isContentEditable ?? false);
        if (selectedLayerId && !isTyping) {
          handleDeleteLayer(selectedLayerId);
        }
      } else if (meta && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLayerId, undo, redo, handleSave]);

  if ((isNew && !mockupId) || (!isNew && isLoadingProject)) {
    return <FullPageSpinner />;
  }

  if (!activeMockup) {
    return <FullPageSpinner />;
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Toolbar
        projectName={projectName}
        onRename={setProjectName}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        onSave={handleSave}
        isSaving={isSaving}
        onExport={handleExport}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_1fr_280px]">
        <div className="order-2 flex flex-col gap-4 lg:order-1">
          <ArtworkUploader onFileSelected={handleUploadArtwork} onAddText={handleAddTextLayer} compact />
          <LayerPanel
            layers={layers}
            selectedLayerId={selectedLayerId}
            onSelect={setSelectedLayerId}
            onToggleVisibility={handleToggleVisibility}
            onToggleLock={handleToggleLock}
            onDuplicate={handleDuplicateLayer}
            onDelete={handleDeleteLayer}
          />
        </div>

        <div className="order-1 flex flex-col gap-3 lg:order-2">
          <div className="flex justify-center">
            <ZoomControls
              zoom={zoom}
              onZoomIn={() => setZoom((z) => clamp(z + 0.1, 0.2, 2))}
              onZoomOut={() => setZoom((z) => clamp(z - 0.1, 0.2, 2))}
              onFit={() => setZoom(0.7)}
              onReset={() => setZoom(1)}
            />
          </div>
          <EditorCanvas
            mockup={activeMockup}
            previewSrc={activeMockup.previewSrc}
            layers={layers}
            selectedLayerId={selectedLayerId}
            onSelectLayer={setSelectedLayerId}
            onChangeLayer={handleChangeLayer}
            zoom={zoom}
            stageRef={stageRef}
          />
        </div>

        <div className="order-3">
          <PropertiesPanel
            layer={selectedLayer}
            onChange={(t) => selectedLayerId && handleChangeLayer(selectedLayerId, t)}
            onRename={(name) => selectedLayerId && handleRenameLayer(selectedLayerId, name)}
            onReplaceImage={(file) => selectedLayerId && handleReplaceLayerImage(selectedLayerId, file)}
            onReorder={(direction) => selectedLayerId && handleReorderLayer(selectedLayerId, direction)}
            onCenter={() => selectedLayerId && handleCenterLayer(selectedLayerId)}
            onResetSize={() => selectedLayerId && handleResetLayerSize(selectedLayerId)}
            onChangeText={(updates) => selectedLayerId && handleChangeTextLayer(selectedLayerId, updates)}
          />
        </div>
      </div>
    </div>
  );
}
