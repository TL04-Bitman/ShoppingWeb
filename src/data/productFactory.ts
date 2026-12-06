import type {
  CategoryIconName,
  LocaleText,
  Product,
  ProductSeed,
  Review,
  SpecRow,
} from '../types';

export const productSeeds = <T extends ProductSeed[]>(seeds: T): T => seeds;

// Shared copy used to flesh out product detail pages.
export const categoryDetailCopy: Record<string, { intro: LocaleText; care: LocaleText }> = {
  home: {
    intro: {
      zh: '从每天都会接触的床品、收纳与餐具出发，我们把材质、尺寸和清洁方式写清楚，让选择变得简单。所有商品均按日常使用频率进行筛选，避免为不常用的功能付费。',
      en: 'Starting from the bedding, storage and tableware you touch every day, we make materials, dimensions and care instructions easy to compare. Every item is chosen around real daily use, so you never pay for features you will not need.',
    },
    care: {
      zh: '建议按商品标签说明清洁与晾晒，避免长时间暴晒；收纳类商品请保持干燥通风，以延长使用周期。',
      en: 'Clean and air-dry according to the care label, and avoid prolonged direct sunlight. Keep storage items dry and ventilated to extend their service life.',
    },
  },
  digital: {
    intro: {
      zh: '数码配件围绕「充电快一点、线材少一点、出门轻一点」来选品。商品页会标注兼容协议、接口与额定功率，帮助你确认与现有设备是否匹配。',
      en: 'Digital accessories are selected around faster charging, fewer cables and lighter bags. Each page lists supported protocols, ports and rated power so you can confirm compatibility before ordering.',
    },
    care: {
      zh: '请使用符合规范的充电器与线材，避免高温、潮湿环境；长期不用时建议保留约 50% 电量存放。',
      en: 'Use certified chargers and cables, and avoid heat or moisture. For long-term storage, keep the battery at around 50% charge.',
    },
  },
  beauty: {
    intro: {
      zh: '个护商品以配方温和、使用步骤简单为优先。我们会在详情中说明主要成分与适用肤质，敏感肌建议先在耳后小面积试用。',
      en: 'Personal care products are chosen for gentle formulas and simple routines. Key ingredients and skin types are listed below; sensitive skin should patch test behind the ear first.',
    },
    care: {
      zh: '请置于阴凉干燥处，避免儿童接触；如出现不适请停止使用并咨询专业人士。',
      en: 'Store in a cool, dry place away from children. Stop using if discomfort occurs and consult a professional if needed.',
    },
  },
  food: {
    intro: {
      zh: '食品饮料按配料表、产地与保存方式筛选，尽量选择配料简单、口味稳定的日常款。页面标注的保质期与储存建议以实际包装为准。',
      en: 'Food and drinks are selected by ingredient list, origin and storage needs, focusing on simple recipes and consistent taste. Always refer to the package for the final shelf life and storage guidance.',
    },
    care: {
      zh: '开封后请尽快食用并按包装说明密封保存；对特定食材过敏的人群请先确认配料表。',
      en: 'Consume soon after opening and reseal as directed. Check the ingredient list carefully if you have food allergies.',
    },
  },
  fashion: {
    intro: {
      zh: '服饰鞋包以通勤与日常场景为主，版型不过度修身，面料注重透气与耐穿。详情页提供尺码建议与洗护方式，方便一次选对。',
      en: 'Clothing and bags are designed for commuting and everyday wear, with comfortable fits and breathable, durable fabrics. Size guidance and care instructions are included to help you choose right the first time.',
    },
    care: {
      zh: '建议冷水温和洗涤，深浅色分开；针织与外套类尽量平铺晾干，避免高温熨烫。',
      en: 'Wash gently in cold water and separate light and dark colors. Dry knits and outerwear flat, and avoid high-temperature ironing.',
    },
  },
  baby: {
    intro: {
      zh: '母婴用品优先考虑安全材质与易清洁结构，玩具类关注边角处理与小零件风险。请在成人看护下使用，并按适用年龄选择。',
      en: 'Baby products prioritize safe materials and easy-clean structures. Toys are checked for smooth edges and small parts. Use under adult supervision and follow the age guidance.',
    },
    care: {
      zh: '首次使用前请按说明清洗；定期检查玩具是否有松动或破损，如有异常请停止使用。',
      en: 'Clean before first use as instructed. Check toys regularly for loose or damaged parts and stop using them if any issue is found.',
    },
  },
  sports: {
    intro: {
      zh: '运动户外商品强调轻量、耐用与收纳方便，适合居家锻炼与周末轻户外。页面会标注承重、尺寸与适用场景，帮助判断是否符合你的运动习惯。',
      en: 'Sports and outdoor gear focuses on light weight, durability and easy storage for home workouts and weekend trips. Load limits, dimensions and use cases are listed to match your routine.',
    },
    care: {
      zh: '使用后请擦干并通风收纳；请勿超载或在不适合的地面上使用，以保障安全。',
      en: 'Wipe dry and store ventilated after use. Do not exceed the load limit or use on unsuitable surfaces.',
    },
  },
  stationery: {
    intro: {
      zh: '文具围绕书写手感、纸张表现与桌面整理展开，适合学生与日常办公。参数中标注笔芯规格、纸张克重与尺寸，便于按习惯挑选。',
      en: 'Stationery is selected for writing comfort, paper quality and desk organization, suitable for study and daily work. Refill sizes, paper weight and dimensions are listed so you can pick by habit.',
    },
    care: {
      zh: '请避免阳光直射与潮湿环境；长时间不用时请将笔具平放或笔尖朝上收纳。',
      en: 'Avoid direct sunlight and humidity. Store pens flat or tip-up when not in use for a long time.',
    },
  },
};

const palettesByCategory: Record<string, [string, string, string][]> = {
  home: [
    ['#f7ede2', '#ead8c2', '#a97c52'],
    ['#eef2f5', '#dbe4eb', '#7d8d9c'],
    ['#f3efe7', '#e5dccb', '#9a8a68'],
  ],
  digital: [
    ['#eaf0f7', '#d2dfee', '#4c6b8a'],
    ['#edf3f1', '#d5e3dd', '#4c7a6b'],
    ['#f2eef7', '#ddd4ef', '#6d5b9e'],
  ],
  beauty: [
    ['#fbeff0', '#f2d5da', '#b56576'],
    ['#f5f1ea', '#e8ddcd', '#9a8464'],
    ['#f9f0f5', '#eed7e4', '#a36186'],
  ],
  food: [
    ['#f7f1e4', '#eadcbe', '#a8814f'],
    ['#f3f6eb', '#dde9d0', '#6f8a55'],
    ['#f9eee7', '#f0d9c8', '#b0714f'],
  ],
  fashion: [
    ['#eef1f5', '#d9e0ea', '#5d6d86'],
    ['#f7f1ea', '#eadcca', '#97785a'],
    ['#f0f4f2', '#d8e6df', '#5b7f73'],
  ],
  baby: [
    ['#fdf2ee', '#f7ddd3', '#c47e68'],
    ['#eef5f9', '#d7e7f1', '#5f87a0'],
    ['#fbf4e4', '#f1e4be', '#b09351'],
  ],
  sports: [
    ['#eef4f4', '#d7e6e7', '#4f7d80'],
    ['#f1f5ec', '#dfead4', '#6f8a58'],
    ['#f4f0ea', '#e7ded1', '#8c7a63'],
  ],
  stationery: [
    ['#f3f0f8', '#e2dcf0', '#73649a'],
    ['#f5f1e8', '#eae0cb', '#9a8355'],
    ['#eef3f7', '#dbe7f0', '#5f7d9a'],
  ],
};

const reviewUsers: LocaleText[] = [
  { zh: '林**', en: 'Lin**' },
  { zh: '周**', en: 'Zhou**' },
  { zh: '陈**', en: 'Chen**' },
  { zh: '苏**', en: 'Su**' },
  { zh: '何**', en: 'He**' },
  { zh: '顾**', en: 'Gu**' },
  { zh: '郑**', en: 'Zheng**' },
  { zh: '许**', en: 'Xu**' },
];

const reviewPool: { rating: number; content: LocaleText }[] = [
  {
    rating: 5,
    content: {
      zh: '包装很仔细，实物和页面描述一致，日常使用很顺手，会推荐给家人。',
      en: 'Well packed and exactly as described. It fits into daily use nicely and I would recommend it to family.',
    },
  },
  {
    rating: 5,
    content: {
      zh: '用了几天，质感比预期好，细节处理得很干净，没有多余的味道。',
      en: 'After a few days of use, the quality is better than expected. Clean finishing and no unwanted smell.',
    },
  },
  {
    rating: 4,
    content: {
      zh: '整体不错，颜色和图片略有差异，不影响使用，性价比可以。',
      en: 'Good overall. The color is slightly different from the photo, but it does not affect use and the value is fair.',
    },
  },
  {
    rating: 5,
    content: {
      zh: '发货快，客服回复也及时，规格说明写得很清楚，一次就选对了。',
      en: 'Shipped quickly and support replied fast. The specifications were clear, so I chose the right one first time.',
    },
  },
  {
    rating: 4,
    content: {
      zh: '功能符合需求，细节还可以再打磨一下，这个价位已经满意。',
      en: 'It meets my needs and some details could be refined, but I am satisfied at this price.',
    },
  },
  {
    rating: 5,
    content: {
      zh: '第二次回购了，家里人都说实用，收纳和清洁都很方便。',
      en: 'Second purchase. Everyone at home finds it practical, and it is easy to store and clean.',
    },
  },
  {
    rating: 5,
    content: {
      zh: '尺寸和页面标注一致，用起来很稳，客服给的搭配建议也很有用。',
      en: 'Dimensions match the listing and it feels stable in use. The pairing advice from support was helpful too.',
    },
  },
  {
    rating: 4,
    content: {
      zh: '说明书清楚，第一次上手没有难度，希望之后能出更多配色。',
      en: 'The instructions are clear and setup was easy. I hope more colors will be available later.',
    },
  },
];

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 100000;
  }
  return hash;
}

function buildReviews(seed: ProductSeed, hash: number): Review[] {
  return Array.from({ length: 6 }, (_, index) => {
    const template = reviewPool[(hash + index * 3) % reviewPool.length];
    const user = reviewUsers[(hash + index) % reviewUsers.length];
    const day = 27 - ((hash + index * 4) % 24);
    const group = seed.variants[0];
    const option = group ? group.options[(index + hash) % group.options.length] : undefined;
    return {
      id: `${seed.id}-review-${index + 1}`,
      user,
      rating: template.rating,
      date: `2025-11-${String(day).padStart(2, '0')}`,
      variant: option ? option.label : seed.spec,
      content: template.content,
    };
  });
}

function buildSpecs(seed: ProductSeed): SpecRow[] {
  return [
    {
      label: { zh: '品牌', en: 'Brand' },
      value: { zh: '好物易购', en: 'Haowu Easy Buy' },
    },
    {
      label: { zh: '商品编号', en: 'SKU' },
      value: { zh: seed.id.toUpperCase(), en: seed.id.toUpperCase() },
    },
    {
      label: { zh: '规格', en: 'Specification' },
      value: seed.spec,
    },
    ...seed.attributes,
    {
      label: { zh: '售后服务', en: 'After-sales' },
      value: {
        zh: '7 天无理由退换，详见售后政策',
        en: '7-day returns; see the after-sales policy',
      },
    },
  ];
}

export function createProducts(seeds: ProductSeed[]): Product[] {
  const indexByCategory: Record<string, number> = {};
  return seeds.map((seed, seedIndex) => {
    const categoryIndex = indexByCategory[seed.category] ?? 0;
    indexByCategory[seed.category] = categoryIndex + 1;
    const paletteList = palettesByCategory[seed.category] ?? palettesByCategory.home;
    const palette = paletteList[categoryIndex % paletteList.length];
    const hash = hashString(seed.id) + seedIndex;
    const reviews = buildReviews(seed, hash);
    const rating =
      Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10;
    const detailCopy = categoryDetailCopy[seed.category] ?? categoryDetailCopy.home;
    return {
      ...seed,
      palette,
      reviews,
      rating,
      reviewCount: reviews.length,
      details: [seed.description, detailCopy.intro, detailCopy.care],
      specs: buildSpecs(seed),
      category: seed.category as CategoryIconName,
    } as Product;
  });
}

