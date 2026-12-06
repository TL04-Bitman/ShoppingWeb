import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const homeSeeds: ProductSeed[] = [
  {
    id: 'hyg-home-01',
    name: { zh: '云朵四季被', en: 'Cloud All-Season Quilt' },
    category: 'home',
    subcategory: 'bedding',
    price: 199,
    originalPrice: 299,
    stock: 120,
    sales: 1860,
    badge: 'self',
    tags: ['featured'],
    spec: { zh: '200×230cm · 羽丝绒', en: '200×230 cm · Down alternative' },
    description: {
      zh: '柔软亲肤的四季被，蓬松度适中，春秋单盖、冬季可搭配被套使用。',
      en: 'A soft all-season quilt with balanced loft for spring and autumn, and easy layering in winter.',
    },
    highlights: [
      { zh: '亲肤磨毛面料', en: 'Soft brushed fabric' },
      { zh: '可机洗易打理', en: 'Machine washable' },
      { zh: '四季适用', en: 'Works all year round' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['cloud', '云朵白', 'Cloud White'],
        ['grey', '浅灰', 'Light Grey'],
        ['oat', '燕麦色', 'Oatmeal'],
      ]),
      group('size', { zh: '尺寸', en: 'Size' }, [
        ['200x230', '200×230cm', '200×230 cm'],
        ['220x240', '220×240cm', '220×240 cm'],
      ]),
    ],
    attributes: [
      spec('材质', 'Material', '100% 聚酯纤维', '100% polyester'),
      spec('填充', 'Filling', '羽丝绒', 'Down alternative'),
      spec('适用季节', 'Season', '四季', 'All seasons'),
      spec('洗涤方式', 'Care', '可机洗（轻柔模式）', 'Machine wash, gentle cycle'),
    ],
  },
  {
    id: 'hyg-home-02',
    name: { zh: '北欧陶瓷马克杯两件套', en: 'Nordic Ceramic Mug Set (2 pcs)' },
    category: 'home',
    subcategory: 'kitchen',
    price: 49.9,
    originalPrice: 79,
    stock: 260,
    sales: 2430,
    badge: 'hot',
    tags: ['home-living'],
    spec: { zh: '350ml × 2 只', en: '350 ml × 2' },
    description: {
      zh: '哑光釉面陶瓷杯，握感舒适，适合咖啡、茶与日常饮水，两色一套。',
      en: 'Matte-glazed ceramic mugs with a comfortable grip, ideal for coffee, tea and daily water, in a two-color set.',
    },
    highlights: [
      { zh: '高温烧制釉面', en: 'High-fired glaze' },
      { zh: '微波炉可用', en: 'Microwave safe' },
      { zh: '两色一套', en: 'Two colors per set' },
    ],
    variants: [
      group('color', { zh: '组合', en: 'Set' }, [
        ['cream-blue', '奶白 + 雾蓝', 'Cream + Mist Blue'],
        ['cream-brown', '奶白 + 暖棕', 'Cream + Warm Brown'],
      ]),
    ],
    attributes: [
      spec('材质', 'Material', '高温陶瓷', 'High-fired ceramic'),
      spec('容量', 'Capacity', '350ml / 只', '350 ml each'),
      spec('数量', 'Quantity', '2 只', '2 mugs'),
      spec('适用', 'Safe for', '微波炉、洗碗机', 'Microwave and dishwasher'),
    ],
  },
  {
    id: 'hyg-home-03',
    name: { zh: '可折叠收纳箱 3 件装', en: 'Foldable Storage Boxes (3-Pack)' },
    category: 'home',
    subcategory: 'storage',
    price: 89,
    originalPrice: 129,
    stock: 180,
    sales: 1520,
    badge: 'hot',
    tags: ['home-living'],
    spec: { zh: '中号 3 件装', en: 'Medium, 3-pack' },
    description: {
      zh: '衣柜、书架与床底都能用的折叠收纳箱，不用时可压平收纳，取物窗口一目了然。',
      en: 'Foldable boxes for wardrobes, shelves and under-bed storage. Fold flat when unused, with a clear window for quick access.',
    },
    highlights: [
      { zh: '透明取物窗口', en: 'Clear access window' },
      { zh: '免安装可折叠', en: 'Folds flat, no assembly' },
      { zh: '承重 15kg', en: 'Holds up to 15 kg' },
    ],
    variants: [
      group('size', { zh: '尺寸', en: 'Size' }, [
        ['medium', '中号 40×30×25cm', 'Medium 40×30×25 cm'],
        ['large', '大号 50×40×30cm', 'Large 50×40×30 cm'],
      ]),
      group('color', { zh: '颜色', en: 'Color' }, [
        ['beige', '米白', 'Beige'],
        ['charcoal', '深灰', 'Charcoal'],
      ]),
    ],
    attributes: [
      spec('材质', 'Material', 'PP 板 + 牛津布', 'PP board + Oxford fabric'),
      spec('展开尺寸', 'Open size', '40×30×25cm', '40×30×25 cm'),
      spec('承重', 'Load limit', '15kg', '15 kg'),
      spec('特点', 'Feature', '可折叠、带提手', 'Foldable with handles'),
    ],
  },
];
