// 首页轮播与内容页静态数据（与前端 src/data/banners.ts 对齐）。
// 内容页（政策/FAQ）保持前端静态维护，后端 /policies 返回 501。

export const banners = [
  {
    id: 1,
    eyebrow: { zh: '本周精选 · 家居日用', en: 'Picks of the week · Home & Living' },
    title: { zh: '换季好物，舒适到家', en: 'Comfort for every season, delivered home' },
    subtitle: {
      zh: '从床品到收纳，把每天用得到的好物整理得清清爽爽。',
      en: 'From bedding to storage, everyday essentials organized with care.',
    },
    cta: { zh: '逛逛家居好物', en: 'Shop home essentials' },
    to: '/category/home',
    theme: 'warm',
    icon: 'home',
    chips: [
      { zh: '亲肤材质', en: 'Soft materials' },
      { zh: '可机洗', en: 'Machine washable' },
    ],
  },
  {
    id: 2,
    eyebrow: { zh: '数码配件 · 出行轻装', en: 'Digital accessories · Travel light' },
    title: { zh: '快充轻装，随时出发', en: 'Fast charging, ready to go' },
    subtitle: {
      zh: '65W 氮化镓与磁吸充电，让桌面和背包都更简单。',
      en: '65W GaN and magnetic charging for a simpler desk and lighter bag.',
    },
    cta: { zh: '查看数码配件', en: 'Browse digital accessories' },
    to: '/category/digital',
    theme: 'cool',
    icon: 'digital',
    chips: [
      { zh: '65W 快充', en: '65W fast charge' },
      { zh: '双口输出', en: 'Dual ports' },
    ],
  },
  {
    id: 3,
    eyebrow: { zh: '关于好物易购', en: 'About Haowu Easy Buy' },
    title: { zh: '认真选品，放心日常', en: 'Carefully chosen, confidently daily' },
    subtitle: {
      zh: '正品渠道、透明价格与 7 天无忧退换，让每一次下单都踏实。',
      en: 'Authentic sourcing, transparent pricing and 7-day returns for peace of mind.',
    },
    cta: { zh: '了解我们的选品', en: 'See how we choose' },
    to: '/about',
    theme: 'sage',
    icon: 'beauty',
    chips: [
      { zh: '正品渠道', en: 'Authentic sourcing' },
      { zh: '售后无忧', en: 'Easy after-sales' },
    ],
  },
];
