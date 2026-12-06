export type Lang = 'zh' | 'en';

export interface LocaleText {
  zh: string;
  en: string;
}

export type CategoryIconName =
  | 'home'
  | 'digital'
  | 'beauty'
  | 'food'
  | 'fashion'
  | 'baby'
  | 'sports'
  | 'stationery';

export interface Subcategory {
  slug: string;
  name: LocaleText;
}

export interface Category {
  slug: string;
  name: LocaleText;
  tagline: LocaleText;
  icon: CategoryIconName;
  palette: [string, string, string];
  subcategories: Subcategory[];
}

export interface VariantOption {
  id: string;
  label: LocaleText;
}

export interface VariantGroup {
  id: string;
  label: LocaleText;
  options: VariantOption[];
}

export interface SpecRow {
  label: LocaleText;
  value: LocaleText;
}

export interface Review {
  id: string;
  user: LocaleText;
  rating: number;
  date: string;
  variant: LocaleText;
  content: LocaleText;
}

export type ProductBadge = 'self' | 'hot' | 'new';

export interface Product {
  id: string;
  name: LocaleText;
  category: CategoryIconName;
  subcategory: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sales: number;
  rating: number;
  reviewCount: number;
  badge?: ProductBadge;
  spec: LocaleText;
  description: LocaleText;
  highlights: LocaleText[];
  tags: string[];
  variants: VariantGroup[];
  specs: SpecRow[];
  details: LocaleText[];
  reviews: Review[];
  palette: [string, string, string];
}

export interface ProductSeed {
  id: string;
  name: LocaleText;
  category: string;
  subcategory: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sales: number;
  badge?: ProductBadge;
  spec: LocaleText;
  description: LocaleText;
  highlights: LocaleText[];
  tags: string[];
  variants: VariantGroup[];
  attributes: SpecRow[];
}

export interface CartLine {
  key: string;
  productId: string;
  optionIds: string[];
  quantity: number;
  selected: boolean;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface User {
  account: string;
  type: 'email' | 'phone';
  name: string;
  addresses: Address[];
}

export type OrderStatus =
  | 'pending_payment'
  | 'pending_shipment'
  | 'pending_receipt'
  | 'completed'
  | 'cancelled';

export type TimelineKey =
  | 'created'
  | 'paid'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface TimelineEntry {
  key: TimelineKey;
  at: string;
}

export interface OrderItem {
  productId: string;
  name: LocaleText;
  spec: LocaleText;
  optionLabels: LocaleText[];
  unitPrice: number;
  quantity: number;
  category: CategoryIconName;
  palette: [string, string, string];
}

export interface Order {
  id: string;
  account: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  goodsTotal: number;
  shippingFee: number;
  total: number;
  address: Address;
  delivery: 'standard' | 'express';
  payment: 'online' | 'cod';
  note?: string;
  timeline: TimelineEntry[];
}

export interface Banner {
  id: number;
  eyebrow: LocaleText;
  title: LocaleText;
  subtitle: LocaleText;
  cta: LocaleText;
  to: string;
  theme: 'warm' | 'cool' | 'sage';
  icon: CategoryIconName;
  chips: LocaleText[];
}

export interface ContactMessage {
  id: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface FaqItem {
  question: LocaleText;
  answer: LocaleText;
}

export interface PolicySection {
  id: string;
  heading: LocaleText;
  paragraphs: LocaleText[];
  bullets?: LocaleText[];
}

export interface PolicyDoc {
  slug: string;
  title: LocaleText;
  intro: LocaleText;
  updated: string;
  sections: PolicySection[];
}
