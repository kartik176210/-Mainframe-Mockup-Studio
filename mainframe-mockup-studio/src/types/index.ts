export type MockupCategory =
  | 'box'
  | 'bottle'
  | 'coffee-cup'
  | 'shopping-bag'
  | 'pouch'
  | 'can'
  | 'cosmetic-jar'
  | 't-shirt'
  | 'notebook'
  | 'business-card';

export interface PrintableArea {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Optional rotation in degrees of the printable area itself (e.g. cans wrap) */
  rotation?: number;
}

export interface MockupVariant {
  id: string;
  label: string;
  previewSrc: string;
  swatch: string;
}

export interface MockupTemplate {
  $id: string;
  name: string;
  category: MockupCategory;
  /** Path to the base SVG/PNG template rendered behind the artwork */
  previewSrc: string;
  /** Optional color variants for the same mockup */
  variants?: MockupVariant[];
  /** Default variant id used when the user opens the editor */
  defaultVariantId?: string;
  /** Base canvas size the template was designed at */
  canvasWidth: number;
  canvasHeight: number;
  printableArea: PrintableArea;
  tags: string[];
  isPremium?: boolean;
}

export interface LayerTransform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  flipX: boolean;
  flipY: boolean;
}

export interface ArtworkLayer {
  id: string;
  name: string;
  imageFileId: string;
  imageUrl: string;
  transform: LayerTransform;
  locked: boolean;
  visible: boolean;
  zIndex: number;
  type?: 'image' | 'text';
  textContent?: string;
  fill?: string;
  fontSize?: number;
}

export interface ProjectDocument {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  ownerId: string;
  name: string;
  mockupId: string;
  mockupCategory: MockupCategory;
  thumbnailFileId: string | null;
  thumbnailUrl: string | null;
  layersJson: string; // serialized ArtworkLayer[]
  lastEditedAt: string;
}

export interface ImageDocument {
  $id: string;
  $createdAt: string;
  ownerId: string;
  fileId: string;
  fileName: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface DownloadDocument {
  $id: string;
  $createdAt: string;
  ownerId: string;
  projectId: string;
  format: 'png' | 'jpg';
  resolution: 'standard' | 'hd';
  transparent: boolean;
}

export interface FavoriteDocument {
  $id: string;
  ownerId: string;
  mockupId: string;
  $createdAt: string;
}

export interface ActivityLogDocument {
  $id: string;
  $createdAt: string;
  ownerId: string;
  action:
    | 'project_created'
    | 'project_renamed'
    | 'project_duplicated'
    | 'project_deleted'
    | 'project_saved'
    | 'mockup_downloaded'
    | 'mockup_favorited'
    | 'mockup_unfavorited'
    | 'account_updated';
  meta: string;
}

export type Theme = 'light' | 'dark';
