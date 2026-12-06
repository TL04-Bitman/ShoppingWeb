import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const fashionSeeds: ProductSeed[] = [
  {
    id: 'hyg-fashion-01',
    name: { zh: '轻量连帽防晒外套', en: 'Lightweight Hooded Sun Jacket' },
    category: 'fashion',
    subcategory: 'outerwear',
    price: 199,
    originalPrice: 299,
    stock: 140,
    sales: 2050,
    badge: 'new',
    tags: ['featured'],
    spec: { zh: 'UPF50+ · 轻量', en: 'UPF50+ · Lightweight' },
    description: {
      zh: '轻薄防晒外套，UPF50+ 面料与可调节帽檐兼顾通勤与周末出行，折叠后可放进随身包。',
      en: 'A light sun jacket with UPF50+ fabric and an adjustable hood, easy to fold into a day bag for commutes and weekends.',
    },
    highlights: [
      { zh: 'UPF50+ 防晒', en: 'UPF50+ protection' },
      { zh: '透气不闷', en: 'Breathable fabric' },
      { zh: '可折叠收纳', en: 'Packs down small' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['mist-blue', '雾蓝', 'Mist Blue'],
        ['cream', '米白', 'Cream'],
        ['black', '黑色', 'Black'],
      ]),
      group('size', { zh: '尺码', en: 'Size' }, [
        ['s', 'S', 'S'],
        ['m', 'M', 'M'],
        ['l', 'L', 'L'],
        ['xl', 'XL', 'XL'],
      ]),
    ],
    attributes: [
      spec('面料', 'Fabric', '锦纶 + 氨纶', 'Nylon + spandex'),
      spec('防晒指数', 'UPF', 'UPF50+', 'UPF50+'),
      spec('版型', 'Fit', '宽松', 'Relaxed'),
      spec('洗涤', 'Care', '冷水手洗', 'Hand wash cold'),
    ],
  },
  {
    id: 'hyg-fashion-02',
    name: { zh: '纯棉基础短袖 3 件装', en: 'Cotton Crew Tee (3-Pack)' },
    category: 'fashion',
    subcategory: 'bottoms',
    price: 99,
    originalPrice: 149,
    stock: 320,
    sales: 4670,
    badge: 'hot',
    tags: [],
    spec: { zh: '100% 精梳棉 · 3 件', en: '100% combed cotton · 3 pcs' },
    description: {
      zh: '200g 精梳棉基础短袖，领口加固不易变形，三件装覆盖日常换洗，单穿或内搭都合适。',
      en: '200g combed cotton tees with reinforced collars that hold their shape. A three-pack covers daily wear, worn alone or layered.',
    },
    highlights: [
      { zh: '200g 精梳棉', en: '200g combed cotton' },
      { zh: '领口加固', en: 'Reinforced collar' },
      { zh: '三件装更实用', en: 'Three-pack value' },
    ],
    variants: [
      group('color', { zh: '配色', en: 'Color set' }, [
        ['mono', '黑白灰', 'Black / white / grey'],
        ['morandi', '莫兰迪色', 'Muted tones'],
      ]),
      group('size', { zh: '尺码', en: 'Size' }, [
        ['s', 'S', 'S'],
        ['m', 'M', 'M'],
        ['l', 'L', 'L'],
        ['xl', 'XL', 'XL'],
      ]),
    ],
    attributes: [
      spec('面料', 'Fabric', '100% 精梳棉', '100% combed cotton'),
      spec('克重', 'Weight', '200g', '200 g'),
      spec('数量', 'Quantity', '3 件', '3 pieces'),
      spec('版型', 'Fit', '常规', 'Regular'),
    ],
  },
  {
    id: 'hyg-fashion-03',
    name: { zh: '通勤帆布托特包', en: 'Everyday Canvas Tote' },
    category: 'fashion',
    subcategory: 'bags',
    price: 129,
    originalPrice: 179,
    stock: 170,
    sales: 1120,
    badge: 'self',
    tags: [],
    spec: { zh: '14 英寸电脑位 · 帆布', en: '14-inch laptop sleeve · Canvas' },
    description: {
      zh: '加厚帆布托特包，内部分区可放 14 英寸电脑与水杯，肩带长度适合通勤与短途出行。',
      en: 'A sturdy canvas tote with compartments for a 14-inch laptop and a water bottle, with straps suited to commutes and short trips.',
    },
    highlights: [
      { zh: '14 英寸电脑位', en: 'Fits a 14-inch laptop' },
      { zh: '加厚帆布', en: 'Heavyweight canvas' },
      { zh: '内置分区口袋', en: 'Interior organizer pockets' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['khaki', '卡其', 'Khaki'],
        ['grey', '雾灰', 'Mist Grey'],
        ['navy', '藏青', 'Navy'],
      ]),
    ],
    attributes: [
      spec('面料', 'Fabric', '加厚帆布', 'Heavyweight canvas'),
      spec('尺寸', 'Size', '38×30×12cm', '38×30×12 cm'),
      spec('容量', 'Capacity', '可放 14 英寸电脑', 'Fits a 14-inch laptop'),
      spec('背法', 'Carry', '手提 / 单肩', 'Hand or shoulder'),
    ],
  },
];
