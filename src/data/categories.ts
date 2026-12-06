import type { Category } from '@/types';

export const categories: Category[] = [
  {
    slug: 'home',
    name: { zh: '家居日用', en: 'Home & Living' },
    tagline: { zh: '床品、收纳与厨房好物', en: 'Bedding, storage and kitchen essentials' },
    icon: 'home',
    palette: ['#f7ede2', '#ead8c2', '#a97c52'],
    subcategories: [
      { slug: 'bedding', name: { zh: '床品织物', en: 'Bedding & Textiles' } },
      { slug: 'storage', name: { zh: '收纳整理', en: 'Storage & Organization' } },
      { slug: 'kitchen', name: { zh: '厨房餐具', en: 'Kitchen & Dining' } },
    ],
  },
  {
    slug: 'digital',
    name: { zh: '数码配件', en: 'Digital Accessories' },
    tagline: { zh: '充电、音频与智能小件', en: 'Charging, audio and smart gadgets' },
    icon: 'digital',
    palette: ['#eaf0f7', '#d2dfee', '#4c6b8a'],
    subcategories: [
      { slug: 'charging', name: { zh: '充电续航', en: 'Charging & Power' } },
      { slug: 'audio', name: { zh: '音频设备', en: 'Audio' } },
      { slug: 'accessories', name: { zh: '智能配件', en: 'Smart Accessories' } },
    ],
  },
  {
    slug: 'beauty',
    name: { zh: '美妆个护', en: 'Beauty & Care' },
    tagline: { zh: '温和清洁与日常护理', en: 'Gentle cleansing and daily care' },
    icon: 'beauty',
    palette: ['#fbeff0', '#f2d5da', '#b56576'],
    subcategories: [
      { slug: 'skincare', name: { zh: '护肤精华', en: 'Skincare' } },
      { slug: 'cleansing', name: { zh: '清洁洗护', en: 'Cleansing' } },
      { slug: 'personal-care', name: { zh: '个人护理', en: 'Personal Care' } },
    ],
  },
  {
    slug: 'food',
    name: { zh: '食品饮料', en: 'Food & Drinks' },
    tagline: { zh: '咖啡、茶饮与休闲零食', en: 'Coffee, tea and everyday snacks' },
    icon: 'food',
    palette: ['#f7f1e4', '#eadcbe', '#a8814f'],
    subcategories: [
      { slug: 'coffee-tea', name: { zh: '咖啡茶饮', en: 'Coffee & Tea' } },
      { slug: 'snacks', name: { zh: '坚果零食', en: 'Nuts & Snacks' } },
      { slug: 'staples', name: { zh: '粮油速食', en: 'Pantry Staples' } },
    ],
  },
  {
    slug: 'fashion',
    name: { zh: '服饰鞋包', en: 'Fashion & Bags' },
    tagline: { zh: '通勤穿搭与轻便出行', en: 'Everyday wear and easy carry' },
    icon: 'fashion',
    palette: ['#eef1f5', '#d9e0ea', '#5d6d86'],
    subcategories: [
      { slug: 'outerwear', name: { zh: '外套上装', en: 'Outerwear & Tops' } },
      { slug: 'bottoms', name: { zh: '裤装裙装', en: 'Bottoms' } },
      { slug: 'bags', name: { zh: '箱包配饰', en: 'Bags & Accessories' } },
    ],
  },
  {
    slug: 'baby',
    name: { zh: '母婴玩具', en: 'Baby & Toys' },
    tagline: { zh: '宝宝日用品与益智玩具', en: 'Baby essentials and learning toys' },
    icon: 'baby',
    palette: ['#fdf2ee', '#f7ddd3', '#c47e68'],
    subcategories: [
      { slug: 'baby-care', name: { zh: '宝宝洗护', en: 'Baby Care' } },
      { slug: 'toys', name: { zh: '益智玩具', en: 'Learning Toys' } },
      { slug: 'feeding', name: { zh: '喂养用品', en: 'Feeding' } },
    ],
  },
  {
    slug: 'sports',
    name: { zh: '运动户外', en: 'Sports & Outdoors' },
    tagline: { zh: '居家运动与轻量户外', en: 'Home workouts and light outdoor gear' },
    icon: 'sports',
    palette: ['#eef4f4', '#d7e6e7', '#4f7d80'],
    subcategories: [
      { slug: 'fitness', name: { zh: '健身训练', en: 'Fitness' } },
      { slug: 'running', name: { zh: '跑步装备', en: 'Running Gear' } },
      { slug: 'camping', name: { zh: '露营出行', en: 'Camping' } },
    ],
  },
  {
    slug: 'stationery',
    name: { zh: '图书文具', en: 'Books & Stationery' },
    tagline: { zh: '书写工具与桌面好物', en: 'Pens, notebooks and desk essentials' },
    icon: 'stationery',
    palette: ['#f3f0f8', '#e2dcf0', '#73649a'],
    subcategories: [
      { slug: 'writing', name: { zh: '书写工具', en: 'Writing' } },
      { slug: 'notebooks', name: { zh: '纸品手账', en: 'Notebooks & Journals' } },
      { slug: 'desk', name: { zh: '桌面用品', en: 'Desk Accessories' } },
    ],
  },
];

export function getCategory(slug: string | undefined): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export function categoryName(slug: string): { zh: string; en: string } {
  const category = getCategory(slug);
  return category ? category.name : { zh: slug, en: slug };
}
