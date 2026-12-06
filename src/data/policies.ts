import type { LocaleText, PolicyDoc, PolicySection } from '@/types';

const p = (zh: string, en: string): LocaleText => ({ zh, en });

const section = (
  id: string,
  headingZh: string,
  headingEn: string,
  paragraphs: LocaleText[],
  bullets?: LocaleText[],
): PolicySection => ({
  id,
  heading: p(headingZh, headingEn),
  paragraphs,
  bullets,
});

const privacy: PolicyDoc = {
  slug: 'privacy',
  title: p('隐私政策', 'Privacy Policy'),
  intro: p(
    '本政策说明好物易购在演示环境中如何收集、使用与保护你的信息。本站不接入真实支付与短信服务，请勿填写真实敏感信息。',
    'This policy explains how Haowu Easy Buy collects, uses and protects information in this demo. No real payment or SMS service is connected; please do not enter sensitive personal data.',
  ),
  updated: '2025-11-20',
  sections: [
    section(
      'collected',
      '我们收集的信息',
      'Information we collect',
      [
        p(
          '为了完成登录、结算与售后沟通，我们会收集你主动填写的账号（邮箱或手机号）、收货人姓名、联系电话、收货地址与订单留言。',
          'To support sign-in, checkout and after-sales communication, we collect the account (email or phone), recipient name, phone number, delivery address and order notes you provide.',
        ),
      ],
      [
        p('账号信息：用于验证码登录与订单归属。', 'Account details: used for code sign-in and order ownership.'),
        p('收货信息：用于结算页填写与订单展示。', 'Delivery details: used at checkout and in order records.'),
        p('留言信息：用于回复咨询与改进服务。', 'Messages: used to reply to enquiries and improve service.'),
      ],
    ),
    section(
      'usage',
      '信息的使用方式',
      'How information is used',
      [
        p(
          '我们仅将信息用于完成你主动发起的操作，例如保存购物车、创建订单、展示订单进度与回复留言，不会用于与购物无关的营销推送。',
          'Information is used only to complete actions you initiate, such as saving a cart, creating an order, showing order progress and replying to messages. It is not used for unrelated marketing.',
        ),
      ],
    ),
    section(
      'storage',
      '存储与保护',
      'Storage and protection',
      [
        p(
          '演示环境中，登录态、购物车与订单保存在当前浏览器的本地存储中，不会上传至服务器。清除浏览器数据后，这些信息将被删除。',
          'In this demo, sign-in state, cart and orders are stored in your browser’s local storage and are not uploaded to a server. Clearing browser data removes them.',
        ),
        p(
          '正式环境接入后端后，我们将采用加密传输、最小权限与访问审计等措施保护数据，并仅在实现服务目的所需的期限内保留。',
          'When a backend is connected, we will protect data with encrypted transport, least-privilege access and audit logging, retaining it only as long as needed for the service.',
        ),
      ],
    ),
    section(
      'cookies',
      'Cookie 与本地存储',
      'Cookies and local storage',
      [
        p(
          '本站使用本地存储记录语言偏好、购物车、登录态与订单，以便刷新后继续浏览。当前不使用第三方广告或统计 Cookie。',
          'This site uses local storage for language preference, cart, sign-in state and orders so you can continue after a refresh. No third-party advertising or analytics cookies are used.',
        ),
      ],
    ),
    section(
      'rights',
      '你的权利',
      'Your rights',
      [
        p(
          '你可以随时在浏览器设置中清除本地数据，或通过“联系我们”请求了解、更正或删除已提交的信息。',
          'You can clear local data in your browser settings at any time, or contact us to access, correct or delete information you submitted.',
        ),
      ],
    ),
    section(
      'contact',
      '联系我们',
      'Contact us',
      [
        p(
          '如对本政策有疑问，请通过客服邮箱 hello@haowuyigou.example 或联系页面留言，我们会在服务时间内回复。',
          'For questions about this policy, email hello@haowuyigou.example or use the contact form. We reply during service hours.',
        ),
      ],
    ),
  ],
};

const terms: PolicyDoc = {
  slug: 'terms',
  title: p('服务条款', 'Terms of Service'),
  intro: p(
    '欢迎使用好物易购。本站为演示项目，所有商品、价格与订单均为模拟数据，不构成真实交易。使用本站即表示你理解并同意以下条款。',
    'Welcome to Haowu Easy Buy. This is a demo project: products, prices and orders are simulated and do not form real transactions. By using this site you agree to the terms below.',
  ),
  updated: '2025-11-20',
  sections: [
    section(
      'service',
      '服务说明',
      'Service description',
      [
        p(
          '本站用于展示电商购买链路，包括浏览、加购、登录、结算与订单查看。演示环境不接入真实支付网关、短信服务与物流接口，不会产生扣款或实际发货。',
          'This site demonstrates an e-commerce purchase flow: browsing, cart, sign-in, checkout and order review. The demo does not connect to real payment, SMS or logistics services, so no charges or shipments occur.',
        ),
      ],
    ),
    section(
      'account',
      '账号与登录',
      'Account and sign-in',
      [
        p(
          '登录采用邮箱或手机验证码方式，演示验证码固定为 123456。请勿使用真实敏感账号信息。你应妥善保管设备与浏览器数据，因设备共用导致的信息泄露由使用者自行承担。',
          'Sign-in uses an email or phone verification code; the demo code is 123456. Please do not use real sensitive account details. You are responsible for your device and browser data when devices are shared.',
        ),
      ],
    ),
    section(
      'pricing',
      '商品与价格',
      'Products and pricing',
      [
        p(
          '商品信息与价格均为演示数据，以人民币（CNY）计价。我们会尽量保持页面信息清晰一致，但不对演示数据的完整性作出保证；正式环境以结算页展示的价格与库存为准。',
          'Product information and prices are demo data in Chinese yuan (CNY). We aim to keep pages clear and consistent but do not guarantee completeness of demo data; in production, the price and stock shown at checkout prevail.',
        ),
        p(
          '页面不承诺“最低价”等绝对化表述，促销与划线价仅用于界面展示，不构成价格保证。',
          'The site does not make absolute claims such as “lowest price”. Promotional and struck-through prices are for interface demonstration only.',
        ),
      ],
    ),
    section(
      'orders',
      '下单与支付',
      'Orders and payment',
      [
        p(
          '提交订单后可在“我的订单”查看状态。在线支付为模拟流程，不会调用真实支付渠道；货到付款同样仅作流程演示。待付款或待发货订单可取消，已取消订单不可恢复。',
          'After submitting an order you can track it under “My Orders”. Online payment is simulated and does not call a real payment channel; cash on delivery is also for demonstration. Orders pending payment or shipment can be cancelled; cancelled orders cannot be restored.',
        ),
      ],
    ),
    section(
      'ip',
      '知识产权',
      'Intellectual property',
      [
        p(
          '本站的界面设计、文案与图形仅用于项目演示。未经许可，不得将本站内容用于商业用途或冒充真实品牌商城。',
          'The interface, copy and graphics are for project demonstration only. Do not use the content commercially or present it as a real brand store without permission.',
        ),
      ],
    ),
    section(
      'changes',
      '条款更新',
      'Changes to these terms',
      [
        p(
          '我们可能根据功能调整更新本条款，更新后的内容会发布在本页面并标注日期。继续使用本站即视为接受更新后的条款。',
          'We may update these terms as features change. Updates will be posted on this page with a date. Continued use of the site means you accept the updated terms.',
        ),
      ],
    ),
  ],
};

const afterSales: PolicyDoc = {
  slug: 'aftersales',
  title: p('售后政策', 'After-sales Policy'),
  intro: p(
    '我们希望在出现问题时，处理方式足够清楚。以下说明适用于本站演示订单，正式环境将以订单页面与客服确认为准。',
    'We want after-sales handling to be clear. The following applies to demo orders on this site; in production, the order page and support confirmation prevail.',
  ),
  updated: '2025-11-20',
  sections: [
    section(
      'scope',
      '售后范围',
      'What is covered',
      [
        p(
          '签收后 7 天内，商品保持完好、配件与包装齐全且不影响二次销售，可申请无理由退换。存在质量问题的商品，请保留照片或视频并在留言中说明。',
          'Within 7 days of delivery, unused items with all accessories and packaging can be returned or exchanged. For quality issues, keep photos or videos and describe the problem in your message.',
        ),
      ],
      [
        p('支持：尺码不合适、颜色与预期不符、运输破损、功能异常。', 'Covered: wrong size, color differs from expectation, shipping damage, functional issues.'),
        p('不支持：已拆封的食品与个护用品、人为损坏、缺少配件或包装。', 'Not covered: opened food or personal-care items, accidental damage, missing accessories or packaging.'),
      ],
    ),
    section(
      'process',
      '退换货流程',
      'Return and exchange process',
      [
        p(
          '提交申请后，我们会在服务时间内确认订单与商品状态，并告知寄回地址。请勿在确认前自行寄回，以免包裹无法匹配订单。',
          'After you submit a request, we confirm the order and item condition during service hours and provide the return address. Please do not ship items back before confirmation.',
        ),
      ],
      [
        p('1. 在“联系我们”留言，附订单号与问题说明。', '1. Use the contact form with your order number and a description.'),
        p('2. 客服确认是否符合退换条件。', '2. Support confirms whether the item qualifies.'),
        p('3. 按要求寄回商品并保留物流单号。', '3. Ship the item as instructed and keep the tracking number.'),
        p('4. 验收后完成退款或换货处理。', '4. After inspection, the refund or exchange is completed.'),
      ],
    ),
    section(
      'delivery',
      '配送与运费',
      'Delivery and shipping fees',
      [
        p(
          '标准配送一般在下单后 48 小时内发出，预计 2–4 天送达；加急配送预计 1–2 天送达。标准配送满 ¥99 免运费，未满收取 ¥8；加急配送满 ¥299 免运费，否则收取 ¥15。',
          'Standard delivery is usually dispatched within 48 hours and arrives in 2–4 days; express delivery arrives in 1–2 days. Standard is free over ¥99 (otherwise ¥8); express is free over ¥299 (otherwise ¥15).',
        ),
        p(
          '演示站点不接入物流查询，订单页仅展示状态与时间线。因质量问题产生的退货运费由我们承担，无理由退换的寄回运费由用户承担。',
          'The demo does not connect to tracking; order pages show status and a timeline only. Return shipping for quality issues is covered by us; change-of-mind returns are paid by the customer.',
        ),
      ],
    ),
    section(
      'refund',
      '退款说明',
      'Refunds',
      [
        p(
          '演示环境不产生真实支付，退款仅为状态演示。正式环境退款将原路退回，到账时间取决于支付渠道，通常为 1–7 个工作日。',
          'The demo does not process real payments; refunds are status demonstrations only. In production, refunds return to the original payment method, typically within 1–7 business days.',
        ),
      ],
    ),
    section(
      'contact',
      '联系客服',
      'Contact support',
      [
        p(
          '服务时间：每日 9:00–21:00。客服邮箱 hello@haowuyigou.example，或通过“联系我们”页面的留言表单提交问题。',
          'Service hours: daily 9:00–21:00. Email hello@haowuyigou.example or use the contact form to reach us.',
        ),
      ],
    ),
  ],
};

export const policies: PolicyDoc[] = [privacy, terms, afterSales];

export function getPolicy(slug: string | undefined): PolicyDoc | undefined {
  return policies.find((policy) => policy.slug === slug);
}
