import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const sportsSeeds: ProductSeed[] = [
  {
    id: 'hyg-sports-01',
    name: { zh: '高弹瑜伽垫 6mm', en: 'High-Grip Yoga Mat 6mm' },
    category: 'sports',
    subcategory: 'fitness',
    price: 109,
    originalPrice: 149,
    stock: 130,
    sales: 2440,
    badge: 'hot',
    tags: ['popular'],
    spec: { zh: '183×61cm · 6mm', en: '183×61 cm · 6mm' },
    description: {
      zh: 'TPE 双面防滑瑜伽垫，6mm 厚度兼顾缓冲与稳定，附赠收纳带，居家练习方便收纳。',
      en: 'A double-sided non-slip TPE mat with 6mm cushioning and stability, including a carry strap for home practice.',
    },
    highlights: [
      { zh: 'TPE 环保材质', en: 'TPE material' },
      { zh: '双面防滑', en: 'Double-sided grip' },
      { zh: '附收纳带', en: 'Carry strap included' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['lilac', '雾紫', 'Lilac'],
        ['sage', '鼠尾草绿', 'Sage'],
        ['charcoal', '深灰', 'Charcoal'],
      ]),
    ],
    attributes: [
      spec('尺寸', 'Size', '183×61cm', '183×61 cm'),
      spec('厚度', 'Thickness', '6mm', '6 mm'),
      spec('材质', 'Material', 'TPE', 'TPE'),
      spec('附件', 'Included', '收纳带', 'Carry strap'),
    ],
  },
  {
    id: 'hyg-sports-02',
    name: { zh: '轻量跑步腰包', en: 'Lightweight Running Belt' },
    category: 'sports',
    subcategory: 'running',
    price: 59,
    originalPrice: 89,
    stock: 240,
    sales: 1410,
    badge: 'self',
    tags: [],
    spec: { zh: '防泼水 · 可触屏', en: 'Water-resistant · Touch-friendly' },
    description: {
      zh: '贴身形跑步腰包，主袋可放手机并支持触屏操作，钥匙与卡片分区收纳，运动时不晃动。',
      en: 'A slim running belt with a touch-friendly phone pocket and separate key and card storage, designed to stay stable while moving.',
    },
    highlights: [
      { zh: '防泼水面料', en: 'Water-resistant fabric' },
      { zh: '触屏可视窗', en: 'Touch-friendly window' },
      { zh: '轻量 85g', en: 'Only 85 g' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['black', '黑色', 'Black'],
        ['green', '荧光绿', 'Neon Green'],
      ]),
    ],
    attributes: [
      spec('面料', 'Fabric', '防泼水尼龙', 'Water-resistant nylon'),
      spec('容量', 'Capacity', '手机 + 钥匙', 'Phone and keys'),
      spec('重量', 'Weight', '85g', '85 g'),
      spec('适用', 'Best for', '跑步 / 骑行', 'Running / cycling'),
    ],
  },
  {
    id: 'hyg-sports-03',
    name: { zh: '折叠露营椅', en: 'Folding Camp Chair' },
    category: 'sports',
    subcategory: 'camping',
    price: 159,
    originalPrice: 219,
    stock: 80,
    sales: 760,
    badge: 'new',
    tags: [],
    spec: { zh: '承重 120kg · 带收纳袋', en: '120 kg load · Carry bag' },
    description: {
      zh: '铝合金折叠露营椅，展开即用，承重 120kg，收纳后体积小巧，适合露营、野餐与阳台休闲。',
      en: 'An aluminium folding chair that opens in seconds, supports up to 120 kg and packs small for camping, picnics or the balcony.',
    },
    highlights: [
      { zh: '铝合金支架', en: 'Aluminium frame' },
      { zh: '承重 120kg', en: '120 kg capacity' },
      { zh: '附收纳袋', en: 'Carry bag included' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['khaki', '卡其', 'Khaki'],
        ['forest', '墨绿', 'Forest Green'],
      ]),
    ],
    attributes: [
      spec('承重', 'Load limit', '120kg', '120 kg'),
      spec('展开尺寸', 'Open size', '52×48×68cm', '52×48×68 cm'),
      spec('重量', 'Weight', '2.1kg', '2.1 kg'),
      spec('附件', 'Included', '收纳袋', 'Carry bag'),
    ],
  },
];
