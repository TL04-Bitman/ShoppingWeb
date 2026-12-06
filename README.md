# 好物易购 · 电商




## 快速开始

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 类型检查 + 生产构建（输出 dist/）
npm run preview  # 预览构建产物
```

- Node.js 20+（已验证 Node 24 / npm 11）
- 使用 `BrowserRouter`，部署静态站点时需要将未知路径回退到 `index.html`（SPA fallback）。

## 演示账号与验证码

- 登录方式：邮箱或手机号 + 验证码
- **演示验证码固定为 `123456`**
- 登录态、购物车、订单与留言保存在浏览器 `localStorage`，清除站点数据后重置
- 未登录可以先加购，结算前会跳转登录；登录后购物车保留

推荐体验流程：

1. 首页浏览分类/轮播 → 进入商品详情 → 选择规格 → 加入购物车
2. 购物车勾选商品 → 去结算（未登录会先登录）
3. 填写收货信息 → 选择配送与支付方式 → 提交订单
4. 下单成功页可「模拟支付」→ 在我的订单中「模拟发货」→「确认收货」
5. 切换右上角 `EN` 检查英文界面与货币/日期格式
6. 缩小窗口到 375px 检查移动端：抽屉分类、筛选弹窗、吸底结算条

## 功能

- **商品浏览**：8 大分类 / 24 个商品；首页三个精选模块、类目快捷入口、服务承诺、品牌故事
- **搜索**：关键词联想、热门搜索、搜索结果页；空结果与清除筛选状态
- **分类页**：子分类、价格区间、仅看现货、综合/销量/价格排序、筛选标签、加载更多 + 分页
- **商品详情**：4 视图画廊与放大、规格选择校验、数量步进、库存提示、加购/立即购买、服务说明、详情/参数/评价 Tab、评分分布与评价筛选、相关推荐
- **购物车**：勾选/全选、数量调整、删除/清空确认、金额汇总、游客加购提示、移动端吸底结算
- **结算**：登录守卫、已保存地址、省市区联动、表单校验、配送/支付方式、运费实时计算、金额明细、协议勾选、防重复提交
- **订单**：成功页（订单号复制、模拟支付）、按状态筛选、详情弹窗、取消/支付/模拟发货/确认收货、状态时间线
- **账号**：验证码倒计时、邮箱/手机切换、登录后回跳原页面、地址自动保存
- **内容页**：品牌故事、联系我们（留言 + FAQ + 售后步骤）、隐私政策 / 服务条款 / 售后政策
- **体验**：中英双语与本地化数字/日期、响应式布局、键盘操作与屏幕阅读器语义、Toast 反馈、减少动态效果偏好

## 路由

| 路径 | 页面 |
| --- | --- |
| `/` | 首页 |
| `/category/:slug` | 分类列表（支持 `?sub=` 子分类） |
| `/search?q=` | 搜索结果 |
| `/product/:id` | 商品详情 |
| `/cart` | 购物车 |
| `/checkout` | 结算（登录守卫） |
| `/order/success/:orderId?` | 下单成功 |
| `/account/orders` | 我的订单（登录守卫） |
| `/login?redirect=` | 登录 / 注册 |
| `/about` | 品牌故事 |
| `/contact` | 联系我们（支持 `#faq`、`#aftersales`） |
| `/policies/:slug` | `privacy` / `terms` / `aftersales` |
| `*` | 404 |

## 项目结构

```text
src/
  App.tsx                 路由表
  main.tsx                React 入口 + Provider + Router
  types.ts                领域类型（Product / Cart / Order / Policy ...）
  components/
    layout/               Header、Mega Menu、移动抽屉、搜索、Footer、Layout
    home/                 分类面板、轮播、服务条、类目宫格、品牌故事、推广位
    product/              ProductCard、ProductVisual（SVG 商品图）、ProductSection
    catalog/              FilterPanel
    ui/                   Icon、Modal/Confirm、Rating、QuantityStepper、Breadcrumbs、EmptyState...
  contexts/               I18n、Toast、Auth、Cart、Order
  data/                   分类、商品种子、轮播、地区、FAQ、政策、搜索热词
  hooks/ui.ts             页面标题、媒体查询、滚动锁、Esc、防抖
  i18n/translations.ts    中英文案字典
  pages/                  12 个页面组件
  styles/global.css       设计变量、布局、组件、响应式与减少动效
  utils/                  价格/日期格式化、购物车 key、运费规则、localStorage
```

### 数据与状态

- 商品数据为本地种子（`src/data/products/*`），`createProducts` 会补充评分、评价、参数与配色
- 商品图使用按分类生成的 SVG 视觉（`ProductVisual`），无外部图片依赖
- 价格使用人民币元（前端展示），后端接入后建议改为整数分存储与传输
- Provider 顺序：`I18n → Toast → Auth → Cart → Order`，订单依赖登录态

`localStorage` 键：

| Key | 内容 |
| --- | --- |
| `hyg.lang.v1` | `zh` / `en` |
| `hyg.cart.v1` | `{ key, productId, optionIds, quantity, selected }[]` |
| `hyg.auth.v1` | `{ account, type, name, addresses }` |
| `hyg.orders.v1` | 订单快照（含时间线、地址快照） |
| `hyg.messages.v1` | 联系表单留言（最多 50 条） |

### 运费与订单状态

- 标准配送：满 `¥99` 免运费，否则 `¥8`；加急配送：满 `¥299` 免运费，否则 `¥15`
- 在线支付下单 → `待付款`；模拟支付 → `待发货`；演示「模拟发货」→ `待收货`；确认收货 → `已完成`
- 货到付款下单直接进入 `待发货`
- 待付款、待发货可取消；取消后不可恢复

## 设计说明

- 主色为克制的暖红 `#e8452c`，白底 + 浅灰分区；价格与主按钮使用同一强调色
- 首页信息层级：工具条 → 品牌/搜索/账户 → 吸顶分类导航 → 左侧分类 + 轮播 + 推广位 → 服务承诺 → 类目 → 商品模块 → 品牌故事 → 页脚
- 字体使用系统中文字体栈；桌面 1200px 容器，平板收起侧栏与分类面板，手机改为抽屉与双列商品
- 不制造虚假紧迫感或绝对化宣传；演示数据与售后政策页面均明确标注

## 验证

```bash
npx tsc --noEmit
npm run build
```

两项均已通过。当前构建体积约 86 KB CSS / 473 KB JS（gzip 约 15 KB / 148 KB）。

## 后端服务

后端已实现，位于 [`backend/`](backend/README.md)：**Fastify 5 + Prisma 6 + MySQL 8**，覆盖分类/商品/评价、验证码登录、地址、购物车、订单（含状态机、库存、幂等）与联系表单。

- 启动方式见 [`backend/README.md`](backend/README.md)（`npm install` → `prisma:push` → `db:seed` → `dev`）。
- 短信/邮件验证码的**发送**部分按要求留白（`console` 占位），待提供供应商实现后接入。
- 详细技术设计与接口契约见 [`docs/BACKEND.md`](docs/BACKEND.md)（该文档以 PostgreSQL 为例，实际实现已按 MySQL 落地，差异点见 backend/README 第 6 节）。

## 已知限制

- 无真实后端/支付/短信/物流；验证码与支付均为演示逻辑
- 商品图为 SVG 插画而非实拍图；接入后端后可替换为 `product_images`
- 多语言内容目前为前端字典与双语字段；后端需支持按语言返回或返回双语字段
- 订单「模拟发货」为演示按钮，正式环境应由后台发货动作触发
