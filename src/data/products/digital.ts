import type { ProductSeed } from '@/types';
import { group, spec } from './shared';

export const digitalSeeds: ProductSeed[] = [
  {
    id: 'hyg-digital-01',
    name: { zh: '65W 氮化镓快充套装', en: '65W GaN Fast Charger Set' },
    category: 'digital',
    subcategory: 'charging',
    price: 129,
    originalPrice: 169,
    stock: 200,
    sales: 3210,
    badge: 'self',
    tags: ['featured'],
    spec: { zh: '65W · 双口 · 含 1m 线', en: '65W · Dual port · 1 m cable' },
    description: {
      zh: '体积小巧的氮化镓充电器，双 USB-C 口可同时为手机与平板充电，出差只带一个就够。',
      en: 'A compact GaN charger with two USB-C ports for a phone and tablet at the same time, so one adapter covers your trip.',
    },
    highlights: [
      { zh: '65W 大功率', en: '65W output' },
      { zh: '双口智能分配', en: 'Smart dual-port sharing' },
      { zh: '折叠插脚', en: 'Foldable prongs' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['white', '白色', 'White'],
        ['graphite', '深灰', 'Graphite'],
      ]),
      group('plug', { zh: '插头', en: 'Plug' }, [
        ['cn', '国标', 'China standard'],
        ['uk', '英标', 'UK standard'],
      ]),
    ],
    attributes: [
      spec('功率', 'Power', '最高 65W', 'Up to 65W'),
      spec('接口', 'Ports', 'USB-C × 2', 'USB-C × 2'),
      spec('协议', 'Protocols', 'PD 3.0 / QC 4+', 'PD 3.0 / QC 4+'),
      spec('线材', 'Cable', '1m C-to-C', '1 m C-to-C'),
    ],
  },
  {
    id: 'hyg-digital-02',
    name: { zh: '磁吸无线充电宝 10000mAh', en: 'Magnetic Wireless Power Bank 10000mAh' },
    category: 'digital',
    subcategory: 'charging',
    price: 159,
    originalPrice: 219,
    stock: 150,
    sales: 2780,
    badge: 'hot',
    tags: ['popular'],
    spec: { zh: '10000mAh · 磁吸无线', en: '10000 mAh · Magnetic wireless' },
    description: {
      zh: '磁吸贴合手机背面即可无线充电，支持 20W 有线快充，通勤与短途出行都方便。',
      en: 'Snap to the back of your phone for wireless charging, with 20W wired fast charging for commutes and short trips.',
    },
    highlights: [
      { zh: '15W 磁吸无线', en: '15W magnetic wireless' },
      { zh: '20W 有线快充', en: '20W wired charging' },
      { zh: '机舱可携带', en: 'Carry-on friendly' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['black', '曜石黑', 'Obsidian Black'],
        ['white', '雾白', 'Mist White'],
        ['blue', '远峰蓝', 'Peak Blue'],
      ]),
    ],
    attributes: [
      spec('容量', 'Capacity', '10000mAh', '10000 mAh'),
      spec('无线输出', 'Wireless', '15W', '15W'),
      spec('有线输出', 'Wired', '20W', '20W'),
      spec('重量', 'Weight', '约 210g', 'About 210 g'),
    ],
  },
  {
    id: 'hyg-digital-03',
    name: { zh: '降噪蓝牙耳机 Air', en: 'Quiet Air Wireless Earbuds' },
    category: 'digital',
    subcategory: 'audio',
    price: 249,
    originalPrice: 349,
    stock: 90,
    sales: 1980,
    badge: 'new',
    tags: [],
    spec: { zh: '主动降噪 · 30h 续航', en: 'ANC · 30h battery' },
    description: {
      zh: '轻量入耳式耳机，主动降噪适合通勤与办公，搭配充电仓最长可用 30 小时。',
      en: 'Lightweight in-ear buds with active noise cancelling for commutes and focus work, up to 30 hours with the charging case.',
    },
    highlights: [
      { zh: '主动降噪', en: 'Active noise cancelling' },
      { zh: '30h 综合续航', en: '30h total battery' },
      { zh: 'IPX4 防汗', en: 'IPX4 sweat resistance' },
    ],
    variants: [
      group('color', { zh: '颜色', en: 'Color' }, [
        ['cloud', '云白', 'Cloud White'],
        ['graphite', '石墨黑', 'Graphite Black'],
      ]),
    ],
    attributes: [
      spec('降噪', 'Noise cancelling', '主动降噪', 'Active'),
      spec('续航', 'Battery', '30 小时（含充电仓）', '30 h with case'),
      spec('蓝牙', 'Bluetooth', '5.3', '5.3'),
      spec('防水', 'Water resistance', 'IPX4', 'IPX4'),
    ],
  },
];
