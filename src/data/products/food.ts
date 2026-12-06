import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const foodSeeds: ProductSeed[] = [
  {
    id: 'hyg-food-01',
    name: { zh: '云南挂耳咖啡 20 包', en: 'Yunnan Drip Coffee (20 bags)' },
    category: 'food',
    subcategory: 'coffee-tea',
    price: 79,
    originalPrice: 109,
    stock: 220,
    sales: 1680,
    badge: 'self',
    tags: [],
    spec: { zh: '10g × 20 包', en: '10 g × 20 bags' },
    description: {
      zh: '云南单一产区咖啡豆研磨分装，热水冲泡三分钟即可，适合办公室与居家手冲。',
      en: 'Single-origin Yunnan coffee, ground and individually packed. Brew with hot water in three minutes at home or in the office.',
    },
    highlights: [
      { zh: '云南单一产区', en: 'Single-origin Yunnan' },
      { zh: '独立锁鲜包装', en: 'Individually sealed' },
      { zh: '中浅/中深可选', en: 'Two roast levels' },
    ],
    variants: [
      group('roast', { zh: '烘焙度', en: 'Roast' }, [
        ['medium-light', '中浅烘', 'Medium-light'],
        ['medium-dark', '中深烘', 'Medium-dark'],
      ]),
    ],
    attributes: [
      spec('产地', 'Origin', '云南', 'Yunnan, China'),
      spec('规格', 'Pack size', '10g × 20 包', '10 g × 20 bags'),
      spec('烘焙度', 'Roast', '中浅 / 中深', 'Medium-light / medium-dark'),
      spec('保质期', 'Shelf life', '12 个月', '12 months'),
    ],
  },
  {
    id: 'hyg-food-02',
    name: { zh: '每日坚果混合装 30 袋', en: 'Daily Nut Mix (30 packs)' },
    category: 'food',
    subcategory: 'snacks',
    price: 99,
    originalPrice: 139,
    stock: 260,
    sales: 3560,
    badge: 'hot',
    tags: ['popular'],
    spec: { zh: '25g × 30 袋', en: '25 g × 30 packs' },
    description: {
      zh: '坚果与果干独立小包装，办公室抽屉常备，每天一袋补充能量，口味清爽不齁。',
      en: 'Individually packed nuts and dried fruit for your desk drawer, one pack a day for a light energy boost.',
    },
    highlights: [
      { zh: '独立小包装', en: 'Single-serve packs' },
      { zh: '坚果 + 果干搭配', en: 'Nuts plus dried fruit' },
      { zh: '轻盐不齁', en: 'Lightly salted' },
    ],
    variants: [
      group('flavor', { zh: '口味', en: 'Flavor' }, [
        ['original', '原味', 'Original'],
        ['light-salt', '轻盐', 'Light salt'],
      ]),
    ],
    attributes: [
      spec('规格', 'Pack size', '25g × 30 袋', '25 g × 30 packs'),
      spec('配料', 'Ingredients', '坚果与果干', 'Nuts and dried fruit'),
      spec('储存', 'Storage', '阴凉干燥处', 'Cool, dry place'),
      spec('保质期', 'Shelf life', '9 个月', '9 months'),
    ],
  },
  {
    id: 'hyg-food-03',
    name: { zh: '高山云雾绿茶 250g', en: 'High-Mountain Green Tea 250g' },
    category: 'food',
    subcategory: 'coffee-tea',
    price: 128,
    originalPrice: 168,
    stock: 130,
    sales: 880,
    badge: 'self',
    tags: [],
    spec: { zh: '250g 罐装', en: '250 g tin' },
    description: {
      zh: '春季采摘的高山绿茶，香气清扬、回甘明显，罐装密封便于日常保存与办公室分享。',
      en: 'Spring-picked high-mountain green tea with a fresh aroma and clean finish, sealed in a tin for easy storage.',
    },
    highlights: [
      { zh: '春季采摘', en: 'Spring harvest' },
      { zh: '清香回甘', en: 'Fresh and sweet finish' },
      { zh: '密封铁罐', en: 'Sealed tin' },
    ],
    variants: [
      group('type', { zh: '采摘时间', en: 'Harvest' }, [
        ['mingqian', '明前', 'Pre-Qingming'],
        ['yuqian', '雨前', 'Pre-Grain Rain'],
      ]),
    ],
    attributes: [
      spec('产地', 'Origin', '浙江', 'Zhejiang, China'),
      spec('净含量', 'Net weight', '250g', '250 g'),
      spec('采摘', 'Harvest', '春季', 'Spring'),
      spec('保存', 'Storage', '密封冷藏', 'Sealed and refrigerated'),
    ],
  },
];
