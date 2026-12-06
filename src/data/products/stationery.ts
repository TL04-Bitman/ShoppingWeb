import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const stationerySeeds: ProductSeed[] = [
  {
    id: 'hyg-stationery-01',
    name: { zh: '按动中性笔 12 支装', en: 'Retractable Gel Pens (12-Pack)' },
    category: 'stationery',
    subcategory: 'writing',
    price: 29.9,
    originalPrice: 45,
    stock: 500,
    sales: 5820,
    badge: 'hot',
    tags: [],
    spec: { zh: '0.5mm · 12 支', en: '0.5 mm · 12 pens' },
    description: {
      zh: '速干中性墨水搭配磨砂笔杆，按动出笔、书写顺滑，12 支装适合学生与办公室常备。',
      en: 'Quick-dry gel ink in a matte barrel with a smooth click mechanism. A 12-pack for study and office supplies.',
    },
    highlights: [
      { zh: '速干墨水', en: 'Quick-dry ink' },
      { zh: '0.5mm 笔尖', en: '0.5 mm tip' },
      { zh: '磨砂防滑笔杆', en: 'Matte non-slip barrel' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Ink color' }, [
        ['black', '黑色', 'Black'],
        ['blue', '蓝色', 'Blue'],
        ['mixed', '黑蓝混装', 'Black + blue'],
      ]),
    ],
    attributes: [
      spec('笔尖', 'Tip size', '0.5mm', '0.5 mm'),
      spec('数量', 'Quantity', '12 支', '12 pens'),
      spec('墨水', 'Ink', '速干中性墨水', 'Quick-dry gel ink'),
      spec('笔杆', 'Barrel', '磨砂塑料', 'Matte plastic'),
    ],
  },
  {
    id: 'hyg-stationery-02',
    name: { zh: '无线桌面台灯', en: 'Wireless Desk Lamp' },
    category: 'stationery',
    subcategory: 'desk',
    price: 169,
    originalPrice: 239,
    stock: 95,
    sales: 690,
    badge: 'new',
    tags: ['home-living'],
    spec: { zh: '4000mAh · 三档色温', en: '4000 mAh · 3 color temperatures' },
    description: {
      zh: '内置 4000mAh 电池的无线台灯，三档色温与无级调光，适合书桌、床头与临时办公位。',
      en: 'A wireless desk lamp with a 4000 mAh battery, three color temperatures and stepless dimming for desks, bedside tables or temporary workspaces.',
    },
    highlights: [
      { zh: '无线便携', en: 'Cordless and portable' },
      { zh: 'Ra95 高显色', en: 'Ra95 color rendering' },
      { zh: '无级调光', en: 'Stepless dimming' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['cream', '奶油白', 'Cream White'],
        ['grey', '深空灰', 'Space Grey'],
      ]),
    ],
    attributes: [
      spec('电池', 'Battery', '4000mAh', '4000 mAh'),
      spec('色温', 'Color temp', '3000–6000K', '3000–6000K'),
      spec('显色', 'CRI', 'Ra95', 'Ra95'),
      spec('充电', 'Charging', 'USB-C', 'USB-C'),
    ],
  },
  {
    id: 'hyg-stationery-03',
    name: { zh: '皮革手账本 A5', en: 'Leather Journal A5' },
    category: 'stationery',
    subcategory: 'notebooks',
    price: 79,
    originalPrice: 109,
    stock: 160,
    sales: 870,
    badge: 'self',
    tags: ['home-living'],
    spec: { zh: 'A5 · 120g 道林纸', en: 'A5 · 120 g woodfree paper' },
    description: {
      zh: 'A5 皮革封面手账本，160 页 120g 道林纸，书写不洇墨，锁线装订可完全平摊。',
      en: 'An A5 journal with a leather cover and 160 pages of 120 g woodfree paper. Ink-friendly and lay-flat sewn binding.',
    },
    highlights: [
      { zh: '120g 道林纸', en: '120 g paper' },
      { zh: '可平摊装订', en: 'Lay-flat binding' },
      { zh: 'A5 便携尺寸', en: 'Portable A5 size' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['brown', '焦糖棕', 'Caramel Brown'],
        ['green', '墨绿', 'Forest Green'],
        ['black', '黑色', 'Black'],
      ]),
    ],
    attributes: [
      spec('尺寸', 'Size', 'A5', 'A5'),
      spec('内页', 'Paper', '120g 道林纸', '120 g woodfree'),
      spec('页数', 'Pages', '160 页', '160 pages'),
      spec('装订', 'Binding', '锁线胶装', 'Sewn binding'),
    ],
  },
];
