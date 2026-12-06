import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const beautySeeds: ProductSeed[] = [
  {
    id: 'hyg-beauty-01',
    name: { zh: '氨基酸温和洁面乳', en: 'Amino Acid Gentle Cleanser' },
    category: 'beauty',
    subcategory: 'cleansing',
    price: 69,
    originalPrice: 99,
    stock: 300,
    sales: 4120,
    badge: 'hot',
    tags: ['popular'],
    spec: { zh: '120g', en: '120 g' },
    description: {
      zh: '氨基酸表活体系，泡沫细腻易冲洗，早晚使用后不紧绷，适合大多数肤质。',
      en: 'An amino-acid surfactant formula with a fine lather that rinses clean without tightness, suitable for most skin types.',
    },
    highlights: [
      { zh: '氨基酸表活', en: 'Amino acid surfactants' },
      { zh: '洗后不紧绷', en: 'No tight feeling' },
      { zh: '无皂基配方', en: 'Soap-free formula' },
    ],
    variants: [
      group('type', { zh: '类型', en: 'Type' }, [
        ['fresh', '清爽型', 'Fresh'],
        ['moist', '滋润型', 'Moisturizing'],
      ]),
    ],
    attributes: [
      spec('净含量', 'Net weight', '120g', '120 g'),
      spec('主要成分', 'Key ingredients', '氨基酸表活', 'Amino acid surfactants'),
      spec('适用肤质', 'Skin type', '中性 / 干性', 'Normal / dry'),
      spec('保质期', 'Shelf life', '3 年', '3 years'),
    ],
  },
  {
    id: 'hyg-beauty-02',
    name: { zh: '玻尿酸保湿精华 30ml', en: 'Hyaluronic Hydrating Serum 30ml' },
    category: 'beauty',
    subcategory: 'skincare',
    price: 139,
    originalPrice: 189,
    stock: 160,
    sales: 2260,
    badge: 'self',
    tags: ['featured'],
    spec: { zh: '30ml', en: '30 ml' },
    description: {
      zh: '多重分子量玻尿酸搭配泛醇，质地清爽好吸收，可叠加面霜使用，适合空调房日常保湿。',
      en: 'Multi-weight hyaluronic acid with panthenol in a light, fast-absorbing texture. Layer under moisturizer for daily hydration.',
    },
    highlights: [
      { zh: '多重玻尿酸', en: 'Multi-weight HA' },
      { zh: '清爽不黏腻', en: 'Light finish' },
      { zh: '敏感肌可用', en: 'Suitable for sensitive skin' },
    ],
    variants: [
      group('texture', { zh: '肤感', en: 'Texture' }, [
        ['light', '清爽', 'Light'],
        ['rich', '滋润', 'Rich'],
      ]),
    ],
    attributes: [
      spec('净含量', 'Net content', '30ml', '30 ml'),
      spec('核心成分', 'Key ingredient', '玻尿酸、泛醇', 'Hyaluronic acid, panthenol'),
      spec('适用肤质', 'Skin type', '所有肤质', 'All skin types'),
      spec('使用方式', 'Usage', '每日早晚各一次', 'Morning and evening'),
    ],
  },
  {
    id: 'hyg-beauty-03',
    name: { zh: '声波电动牙刷', en: 'Sonic Electric Toothbrush' },
    category: 'beauty',
    subcategory: 'personal-care',
    price: 179,
    originalPrice: 259,
    stock: 110,
    sales: 1340,
    badge: 'new',
    tags: [],
    spec: { zh: '3 档模式 · 30 天续航', en: '3 modes · 30-day battery' },
    description: {
      zh: '声波振动配合小圆刷头，三档模式覆盖日常清洁与敏感牙龈，充一次电可用约 30 天。',
      en: 'Sonic vibration with a compact round brush head. Three modes cover daily cleaning and sensitive gums, with about 30 days per charge.',
    },
    highlights: [
      { zh: '38000 次/分振动', en: '38,000 vibrations/min' },
      { zh: '3 档清洁模式', en: '3 cleaning modes' },
      { zh: 'IPX7 全身防水', en: 'IPX7 waterproof' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['pearl', '珍珠白', 'Pearl White'],
        ['mint', '薄荷绿', 'Mint Green'],
        ['pink', '雾粉', 'Misty Pink'],
      ]),
    ],
    attributes: [
      spec('振动频率', 'Frequency', '38000 次/分', '38,000 per minute'),
      spec('模式', 'Modes', '3 档', '3 modes'),
      spec('续航', 'Battery life', '约 30 天', 'About 30 days'),
      spec('防水', 'Water resistance', 'IPX7', 'IPX7'),
    ],
  },
];
