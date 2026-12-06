import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const babySeeds: ProductSeed[] = [
  {
    id: 'hyg-baby-01',
    name: { zh: '婴儿纯棉纱布浴巾', en: 'Cotton Gauze Baby Towel' },
    category: 'baby',
    subcategory: 'baby-care',
    price: 59,
    originalPrice: 89,
    stock: 210,
    sales: 1560,
    badge: 'self',
    tags: [],
    spec: { zh: '90×90cm · 6 层纱布', en: '90×90 cm · 6-layer gauze' },
    description: {
      zh: '六层纯棉纱布浴巾，吸水快、易晾干，越洗越柔软，可兼作包被与哺乳巾。',
      en: 'A six-layer cotton gauze towel that absorbs quickly and dries fast, softening with each wash. Also works as a swaddle or nursing cover.',
    },
    highlights: [
      { zh: '100% 纯棉纱布', en: '100% cotton gauze' },
      { zh: '6 层吸水', en: '6 absorbent layers' },
      { zh: '一巾多用', en: 'Multiple uses' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['white', '云朵白', 'Cloud White'],
        ['yellow', '浅黄', 'Light Yellow'],
        ['pink', '浅粉', 'Light Pink'],
      ]),
    ],
    attributes: [
      spec('材质', 'Material', '100% 棉', '100% cotton'),
      spec('尺寸', 'Size', '90×90cm', '90×90 cm'),
      spec('层数', 'Layers', '6 层', '6 layers'),
      spec('适用', 'Suitable for', '新生儿及以上', 'Newborns and up'),
    ],
  },
  {
    id: 'hyg-baby-02',
    name: { zh: '木质益智积木 60 粒', en: 'Wooden Building Blocks (60 pcs)' },
    category: 'baby',
    subcategory: 'toys',
    price: 119,
    originalPrice: 159,
    stock: 100,
    sales: 980,
    badge: 'new',
    tags: [],
    spec: { zh: '60 粒 · 榉木', en: '60 pieces · Beech wood' },
    description: {
      zh: '榉木积木采用水性漆与圆角处理，包含字母、数字与几何形状，适合亲子搭建与启蒙认知。',
      en: 'Beech blocks with water-based paint and rounded edges, including letters, numbers and shapes for play and early learning.',
    },
    highlights: [
      { zh: '榉木材质', en: 'Solid beech wood' },
      { zh: '圆角打磨', en: 'Rounded edges' },
      { zh: '水性漆', en: 'Water-based paint' },
    ],
    variants: [
      group('set', { zh: '套装', en: 'Set' }, [
        ['basic', '基础款', 'Basic'],
        ['bucket', '收纳桶款', 'With storage bucket'],
      ]),
    ],
    attributes: [
      spec('材质', 'Material', '榉木', 'Beech wood'),
      spec('数量', 'Pieces', '60 粒', '60 pieces'),
      spec('适用年龄', 'Age', '3 岁以上', 'Ages 3+'),
      spec('漆面', 'Finish', '水性漆', 'Water-based paint'),
    ],
  },
  {
    id: 'hyg-baby-03',
    name: { zh: '儿童保温吸管杯', en: 'Kids Insulated Straw Bottle' },
    category: 'baby',
    subcategory: 'feeding',
    price: 89,
    originalPrice: 119,
    stock: 190,
    sales: 1730,
    badge: 'hot',
    tags: [],
    spec: { zh: '400ml · 316 不锈钢', en: '400 ml · 316 stainless steel' },
    description: {
      zh: '316 不锈钢内胆搭配防呛吸管，保温约 6 小时，杯盖可拆洗，适合幼儿园与日常出行。',
      en: 'A 316 stainless steel bottle with a spill-resistant straw, about 6 hours of insulation and a removable lid for easy cleaning.',
    },
    highlights: [
      { zh: '316 不锈钢内胆', en: '316 stainless liner' },
      { zh: '防呛吸管', en: 'Spill-resistant straw' },
      { zh: '6 小时保温', en: '6-hour insulation' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['yellow', '奶油黄', 'Cream Yellow'],
        ['blue', '天空蓝', 'Sky Blue'],
        ['pink', '樱花粉', 'Sakura Pink'],
      ]),
    ],
    attributes: [
      spec('容量', 'Capacity', '400ml', '400 ml'),
      spec('内胆', 'Liner', '316 不锈钢', '316 stainless steel'),
      spec('保温', 'Insulation', '约 6 小时', 'About 6 hours'),
      spec('适用', 'Suitable for', '2 岁以上', 'Ages 2+'),
    ],
  },
];
