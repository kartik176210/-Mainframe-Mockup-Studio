import { useEffect, useRef, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Rect, Transformer, Group, Line, Text as KonvaText } from 'react-konva';
import useImage from 'use-image';
import Konva from 'konva';
import type { ArtworkLayer, MockupTemplate } from '@/types';
import { clamp } from '@/lib/utils';

interface EditorCanvasProps {
  mockup: MockupTemplate;
  previewSrc: string;
  layers: ArtworkLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onChangeLayer: (id: string, transform: Partial<ArtworkLayer['transform']>) => void;
  zoom: number;
  stageRef: React.RefObject<Konva.Stage>;
}

function BackgroundImage({ src }: { src: string }) {
  const [image] = useImage(src, 'anonymous');
  return image ? <KonvaImage image={image} width={800} height={800} listening={false} /> : null;
}

function useStableImage(src: string) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) {
      setImage(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setImage(null);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return image;
}

function ArtworkLayerNode({
  layer,
  printable,
  isSelected,
  onSelect,
  onChange,
}: {
  layer: ArtworkLayer;
  printable: MockupTemplate['printableArea'];
  isSelected: boolean;
  onSelect: () => void;
  onChange: (transform: Partial<ArtworkLayer['transform']>) => void;
}) {
  const image = useStableImage(layer.type === 'image' ? layer.imageUrl : '');
  const shapeRef = useRef<Konva.Image | Konva.Text | null>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  if (!layer.visible) return null;

  const constrainPosition = (x: number, y: number, w: number, h: number) => {
    const minX = printable.x;
    const minY = printable.y;
    const maxX = printable.x + printable.width - w;
    const maxY = printable.y + printable.height - h;
    return {
      x: clamp(x, Math.min(minX, maxX), Math.max(minX, maxX)),
      y: clamp(y, Math.min(minY, maxY), Math.max(minY, maxY)),
    };
  };

  return (
    <>
      {layer.type === 'text' ? (
        <KonvaText
          ref={(node) => {
            if (node) {
              shapeRef.current = node;
            }
          }}
          text={layer.textContent || 'Text'}
          x={layer.transform.x}
          y={layer.transform.y}
          width={layer.transform.width}
          height={layer.transform.height}
          rotation={layer.transform.rotation}
          opacity={layer.transform.opacity}
          fill={layer.fill || '#111111'}
          fontSize={layer.fontSize || 32}
          draggable={!layer.locked}
          onClick={onSelect}
          onTap={onSelect}
          onDragMove={(e) => {
            const node = e.target;
            const { x, y } = constrainPosition(node.x(), node.y(), layer.transform.width, layer.transform.height);
            node.x(x);
            node.y(y);
          }}
          onDragEnd={(e) => {
            onChange({ x: e.target.x(), y: e.target.y() });
          }}
          onTransformEnd={() => {
            const node = shapeRef.current;
            if (!node) return;
            const newWidth = Math.max(20, node.width() * Math.abs(node.scaleX()));
            const newHeight = Math.max(20, node.height() * Math.abs(node.scaleY()));
            node.scaleX(1);
            node.scaleY(1);
            onChange({
              x: node.x(),
              y: node.y(),
              width: newWidth,
              height: newHeight,
              rotation: node.rotation(),
            });
          }}
        />
      ) : (
        <KonvaImage
          ref={(node) => {
            if (node) {
              shapeRef.current = node;
            }
          }}
          image={image ?? undefined}
          x={layer.transform.x}
          y={layer.transform.y}
          width={layer.transform.width}
          height={layer.transform.height}
          rotation={layer.transform.rotation}
          opacity={layer.transform.opacity}
          scaleX={layer.transform.flipX ? -1 : 1}
          scaleY={layer.transform.flipY ? -1 : 1}
          offsetX={layer.transform.flipX ? layer.transform.width : 0}
          offsetY={layer.transform.flipY ? layer.transform.height : 0}
          draggable={!layer.locked}
          onClick={onSelect}
          onTap={onSelect}
          onDragMove={(e) => {
            const node = e.target;
            const { x, y } = constrainPosition(
              node.x() - (layer.transform.flipX ? layer.transform.width : 0) * 0,
              node.y(),
              layer.transform.width,
              layer.transform.height,
            );
            node.x(x);
            node.y(y);
          }}
          onDragEnd={(e) => {
            onChange({ x: e.target.x(), y: e.target.y() });
          }}
          onTransformEnd={() => {
            const node = shapeRef.current;
            if (!node) return;
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();
            const newWidth = Math.max(20, node.width() * Math.abs(scaleX));
            const newHeight = Math.max(20, node.height() * Math.abs(scaleY));
            node.scaleX(layer.transform.flipX ? -1 : 1);
            node.scaleY(layer.transform.flipY ? -1 : 1);
            onChange({
              x: node.x(),
              y: node.y(),
              width: newWidth,
              height: newHeight,
              rotation: node.rotation(),
            });
          }}
        />
      )}
      {isSelected && !layer.locked && (
        <Transformer
          ref={trRef}
          rotateEnabled
          keepRatio={false}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) return oldBox;
            return newBox;
          }}
        />
      )}
    </>
  );
}

export function EditorCanvas({
  mockup,
  previewSrc,
  layers,
  selectedLayerId,
  onSelectLayer,
  onChangeLayer,
  zoom,
  stageRef,
}: EditorCanvasProps) {
  const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="flex items-center justify-center overflow-auto rounded-xl2 border border-neutral-200 bg-[repeating-conic-gradient(#f3f3f3_0%_25%,#ffffff_0%_50%)] bg-[length:20px_20px] p-6 dark:border-neutral-800 dark:bg-neutral-900">
      <Stage
        ref={stageRef}
        width={800}
        height={800}
        scaleX={zoom}
        scaleY={zoom}
        style={{ background: 'transparent' }}
        onMouseDown={(e) => {
          if (e.target === e.target.getStage()) onSelectLayer(null);
        }}
      >
        <Layer>
          <BackgroundImage src={previewSrc} />
          <Rect
            x={mockup.printableArea.x}
            y={mockup.printableArea.y}
            width={mockup.printableArea.width}
            height={mockup.printableArea.height}
            stroke="#6c4bff"
            strokeWidth={1.5}
            dash={[6, 4]}
            listening={false}
          />
        </Layer>
        <Layer
          clipX={mockup.printableArea.x}
          clipY={mockup.printableArea.y}
          clipWidth={mockup.printableArea.width}
          clipHeight={mockup.printableArea.height}
        >
          {sortedLayers.map((layer) => (
            <Group key={layer.id}>
              <ArtworkLayerNode
                layer={layer}
                printable={mockup.printableArea}
                isSelected={layer.id === selectedLayerId}
                onSelect={() => onSelectLayer(layer.id)}
                onChange={(t) => onChangeLayer(layer.id, t)}
              />
            </Group>
          ))}
        </Layer>
        <Layer listening={false}>
          {/* Center snap guidelines, shown statically as subtle references */}
          <Line
            points={[400, 0, 400, 800]}
            stroke="#6c4bff"
            strokeWidth={0.5}
            dash={[2, 4]}
            opacity={0.25}
          />
          <Line
            points={[0, 400, 800, 400]}
            stroke="#6c4bff"
            strokeWidth={0.5}
            dash={[2, 4]}
            opacity={0.25}
          />
        </Layer>
      </Stage>
    </div>
  );
}
