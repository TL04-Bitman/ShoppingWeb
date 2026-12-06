import type { FaqItem } from '@/types';

export const faqs: FaqItem[] = [
  {
    question: { zh: '下单后多久发货？', en: 'How soon will my order ship?' },
    answer: {
      zh: '订单支付后一般在 48 小时内安排发货，偏远地区可能顺延 1–2 天。本站为演示项目，不产生真实物流。',
      en: 'Orders are usually prepared within 48 hours after payment; remote areas may take 1–2 days longer. This is a demo site with no real shipment.',
    },
  },
  {
    question: { zh: '支持哪些支付方式？', en: 'Which payment methods are supported?' },
    answer: {
      zh: '结算页提供在线支付（模拟）与货到付款两种方式。本期不接入真实支付网关，不会产生任何扣款。',
      en: 'Checkout offers online payment (simulated) and cash on delivery. No real payment gateway is connected and no charge will be made.',
    },
  },
  {
    question: { zh: '运费怎么计算？', en: 'How is shipping calculated?' },
    answer: {
      zh: '标准配送满 ¥99 免运费，未满收取 ¥8；加急配送满 ¥299 免运费，否则收取 ¥15。结算页会实时显示运费。',
      en: 'Standard delivery is free over ¥99, otherwise ¥8; express delivery is free over ¥299, otherwise ¥15. Shipping is shown live at checkout.',
    },
  },
  {
    question: { zh: '如何申请退换货？', en: 'How do I request a return or exchange?' },
    answer: {
      zh: '签收后 7 天内，商品保持完好即可申请无理由退换。请在“联系我们”留言并附上订单号，我们会说明寄回方式与后续步骤。',
      en: 'Within 7 days of delivery, unused items in original condition can be returned. Leave a message with your order number on the Contact page and we will explain the return steps.',
    },
  },
  {
    question: { zh: '可以开具发票吗？', en: 'Can I request an invoice?' },
    answer: {
      zh: '演示站点暂不提供真实发票。若你需要了解发票类型与开具流程，可在留言表单选择“发票”主题咨询。',
      en: 'This demo does not issue real invoices. To learn about invoice types and the process, choose the “Invoice” topic in the contact form.',
    },
  },
  {
    question: { zh: '游客可以先加购再登录吗？', en: 'Can guests add items before signing in?' },
    answer: {
      zh: '可以。购物车会保存在当前浏览器中，结算前使用邮箱或手机验证码登录即可，登录后购物车内容会保留。',
      en: 'Yes. Your cart is saved in this browser. Sign in with an email or phone code before checkout and your items will remain.',
    },
  },
];

export const contactTopics = [
  { id: 'order', label: { zh: '订单问题', en: 'Order issue' } },
  { id: 'delivery', label: { zh: '配送问题', en: 'Delivery issue' } },
  { id: 'return', label: { zh: '退换货', en: 'Return or exchange' } },
  { id: 'invoice', label: { zh: '发票', en: 'Invoice' } },
  { id: 'other', label: { zh: '其他', en: 'Other' } },
];
