import type { MockupCategory, MockupTemplate } from '@/types';

export const CATEGORY_LABELS: Record<MockupCategory, string> = {
  box: 'Box',
  bottle: 'Bottle',
  'coffee-cup': 'Coffee Cup',
  'shopping-bag': 'Shopping Bag',
  pouch: 'Pouch',
  can: 'Can',
  'cosmetic-jar': 'Cosmetic Jar',
  't-shirt': 'T-Shirt',
  notebook: 'Notebook',
  'business-card': 'Business Card',
};

export const CATEGORY_ORDER: MockupCategory[] = [
  'box',
  'bottle',
  'coffee-cup',
  'shopping-bag',
  'pouch',
  'can',
  'cosmetic-jar',
  't-shirt',
  'notebook',
  'business-card',
];

/**
 * The full mockup library. Each template renders an SVG base (public/mockups/*.svg)
 * with a defined printable area that artwork is constrained to in the editor.
 * Add new templates here — no code changes required elsewhere.
 */
export const MOCKUP_CATALOG: MockupTemplate[] = [
  {
    $id: 'box-front-01',
    name: 'Carton Box — Front Angle',
    category: 'box',
    previewSrc: '/mockups/box.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 176, y: 380, width: 140, height: 220 },
    tags: ['carton', 'shipping', 'retail', 'product box'],
  },
  {
    $id: 'bottle-glass-01',
    name: 'Glass Bottle — Studio',
    category: 'bottle',
    previewSrc: '/mockups/bottle.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 290, y: 380, width: 220, height: 240 },
    tags: ['beverage', 'glass', 'label', 'drink'],
  },
  {
    $id: 'coffee-cup-01',
    name: 'Coffee Cup — Sleeve',
    category: 'coffee-cup',
    previewSrc: '/mockups/coffee-cup.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 300, y: 360, width: 200, height: 230 },
    tags: ['cafe', 'to-go', 'paper cup', 'coffee'],
  },
  {
    $id: 'shopping-bag-01',
    name: 'Paper Shopping Bag',
    category: 'shopping-bag',
    previewSrc: '/mockups/shopping-bag.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 290, y: 420, width: 220, height: 220 },
    tags: ['retail', 'paper bag', 'boutique'],
  },
  {
    $id: 'pouch-01',
    name: 'Stand-Up Pouch',
    category: 'pouch',
    previewSrc: '/mockups/pouch.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 280, y: 380, width: 240, height: 240 },
    tags: ['snack', 'food', 'flexible packaging'],
  },
  {
    $id: 'can-01',
    name: 'Beverage Can — Studio',
    category: 'can',
    previewSrc: '/mockups/can.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 270, y: 300, width: 260, height: 260 },
    tags: ['soda', 'energy drink', 'aluminum'],
  },
  {
    $id: 'cosmetic-jar-01',
    name: 'Cosmetic Jar — Cream',
    category: 'cosmetic-jar',
    previewSrc: '/mockups/cosmetic-jar.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 280, y: 380, width: 240, height: 200 },
    tags: ['skincare', 'beauty', 'cream jar'],
  },
  {
    $id: 't-shirt-01',
    name: 'Cotton T-Shirt — Front',
    category: 't-shirt',
    previewSrc: '/mockups/t-shirt.svg',
    variants: [
      { id: 'white', label: 'White', previewSrc: '/mockups/t-shirt.svg', swatch: '#f5f5f5' },
      { id: 'black', label: 'Black', previewSrc: '/mockups/t-shirt-black.svg', swatch: '#111111' },
      { id: 'navy', label: 'Navy', previewSrc: '/mockups/t-shirt-navy.svg', swatch: '#233b6e' },
      { id: 'red', label: 'Red', previewSrc: '/mockups/t-shirt-red.svg', swatch: '#c0392b' },
    ],
    defaultVariantId: 'white',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 300, y: 320, width: 200, height: 220 },
    tags: ['apparel', 'merch', 'cotton tee'],
  },
  {
    $id: 'notebook-01',
    name: 'Hardcover Notebook',
    category: 'notebook',
    previewSrc: '/mockups/notebook.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 260, y: 300, width: 280, height: 240 },
    tags: ['stationery', 'journal', 'hardcover'],
  },
  {
    $id: 'business-card-01',
    name: 'Business Card — Flat',
    category: 'business-card',
    previewSrc: '/mockups/business-card.svg',
    canvasWidth: 800,
    canvasHeight: 800,
    printableArea: { x: 180, y: 340, width: 440, height: 220 },
    tags: ['stationery', 'corporate', 'print'],
  },
];

export function getMockupById(id: string): MockupTemplate | undefined {
  return MOCKUP_CATALOG.find((m) => m.$id === id);
}

export function getMockupsByCategory(category: MockupCategory | 'all'): MockupTemplate[] {
  if (category === 'all') return MOCKUP_CATALOG;
  return MOCKUP_CATALOG.filter((m) => m.category === category);
}

export function searchMockups(query: string): MockupTemplate[] {
  const q = query.trim().toLowerCase();
  if (!q) return MOCKUP_CATALOG;
  return MOCKUP_CATALOG.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      CATEGORY_LABELS[m.category].toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q)),
  );
}
