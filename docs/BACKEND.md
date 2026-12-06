# 好物易购 · 后端开发技术文档

> 版本：v1.0（2025-12）  
> 对应前端：`haowu-yigou`（React 19 + TypeScript + Vite）  
> 目标：为当前前端提供可落地的后端实现方案，覆盖数据模型、REST API、认证、订单状态机、安全与部署，使前后端可分头开发。

## 1. 文档范围

本文档回答四件事：

1. 前端目前有哪些页面、状态与接口需求；
2. 后端应如何建模商品、用户、购物车、订单与内容；
3. 前后端之间的 HTTP 契约是什么（路径、参数、响应、错误码）；
4. 如何从当前 localStorage 演示模式平滑切换到真实服务。

不在本期范围：真实支付渠道、短信/邮件供应商、物流轨迹、推荐算法、完整运营后台 UI。相关扩展点会在对应章节标注。

## 2. 当前前端现状

### 2.1 技术栈

- React 19 + TypeScript 5.9 + Vite 7
- React Router 7（`BrowserRouter`，需服务端 SPA fallback）
- 无 UI 库、无状态库；Context + `localStorage`
- 无后端请求层，所有数据来自 `src/data` 的本地种子

### 2.2 数据与交互规模（用于种子数据对齐）

- 8 个一级分类（`home`、`digital`、`beauty`、`food`、`fashion`、`baby`、`sports`、`stationery`），每类 3 个子分类
- 24 个商品（每类 3 个），SKU 形如 `hyg-home-01`
- 每个商品 1–2 组规格（颜色/尺寸/容量等），6 条演示评价
- 首页模块：`featured`、`popular`、`home-living` 三个标签各 4 个商品
- 演示验证码固定 `123456`；订单号形如 `HYG20251206123456`
- 金额字段为人民币元（浮点展示），后端建议改用整数分

### 2.3 前端页面与后端依赖

| 前端路由 | 需要后端提供 |
| --- | --- |
| `/` | 分类树、轮播、精选/热销/居家商品列表 |
| `/category/:slug`、`/search` | 商品分页查询、筛选、排序、搜索 |
| `/product/:id` | 商品详情、规格、参数、评价分页与评分分布 |
| `/cart` | 游客本地购物车；登录后可选同步服务端购物车 |
| `/checkout` | 地址列表、运费/金额试算、下单 |
| `/order/success/:id` | 订单详情、模拟支付 |
| `/account/orders` | 订单列表/详情、取消、支付、确认收货（发货为后台能力） |
| `/login` | 发送验证码、验证码登录、当前用户、退出 |
| `/about`、`/contact` | 内容页可静态；联系表单需提交接口 |
| `/policies/*` | 政策内容（可静态或 CMS 返回） |

### 2.4 当前本地状态（迁移时需清理）

| localStorage Key | 结构 | 迁移建议 |
| --- | --- | --- |
| `hyg.lang.v1` | `"zh" \| "en"` | 保留，或改为用户偏好接口 |
| `hyg.cart.v1` | `{ key, productId, optionIds, quantity, selected }[]` | 可保留游客购物车；登录后合并到服务端 |
| `hyg.auth.v1` | `{ account, type, name, addresses }` | 迁移为用户资料 + 地址接口，前端只保留 token |
| `hyg.orders.v1` | `Order[]`（含快照、时间线） | 改为订单接口；不再本地写入 |
| `hyg.messages.v1` | 留言数组（最多 50 条） | 改为联系表单接口 |

## 3. 推荐技术栈与架构

### 3.1 技术选型（推荐）

| 层面 | 选型 | 说明 |
| --- | --- | --- |
| 运行时 | Node.js 20 LTS / 22 LTS | 与前端同语言，便于共享类型 |
| 语言 | TypeScript 5.x | 严格模式 |
| Web 框架 | Fastify 5 | 性能好、Schema 驱动、生态成熟；Express 亦可 |
| ORM | Prisma 6 | 迁移、类型安全、事务 API 清晰 |
| 数据库 | PostgreSQL 16 | 事务、约束、索引、JSONB 快照 |
| 缓存/限流 | Redis 7 | 验证码、限流、会话黑名单、热点缓存 |
| 校验 | Zod | 请求 DTO 与 OpenAPI 生成 |
| 认证 | JWT Access + Refresh Cookie | Access 15 min，Refresh 30 天轮换 |
| 文档 | OpenAPI 3.1 + Swagger UI | 由 Zod/路由生成，前端可生成 SDK |
| 测试 | Vitest + Supertest + Testcontainers | 单元 + 集成；Playwright 做端到端 |
| 包管理 | pnpm | 锁定依赖、workspace 可选 |
| 部署 | Docker Compose + Nginx | Node + Postgres + Redis；生产可托管 RDS |

替代方案：NestJS（团队更熟）、Spring Boot + MySQL（企业 Java 栈）。契约与数据模型保持不变。

### 3.2 建议目录

```text
backend/
  prisma/
    schema.prisma
    migrations/
    seed.ts                 # 与前端 24 个 SKU 对齐的种子
  src/
    app.ts                  # Fastify 实例、插件、路由注册
    server.ts               # 启动入口
    config/env.ts           # Zod 校验环境变量
    plugins/
      auth.ts               # JWT 解析、requireUser
      error-handler.ts      # 统一错误信封
      request-context.ts    # requestId、语言
      rate-limit.ts
    modules/
      auth/                 # codes、sessions、refresh、logout
      users/
      catalog/              # categories、products、reviews、banners
      cart/
      addresses/
      orders/               # 下单、支付、取消、发货、收货
      content/              # policies、contact messages
      admin/                # 发货、商品/评价审核（最小能力）
    lib/
      money.ts              # 分/元转换、四舍五入
      pricing.ts            # 运费、总额计算（纯函数）
      order-state.ts        # 状态机
      id.ts                 # 订单号、requestId
      passwordless.ts       # 验证码生成/校验
  tests/
    unit/
    integration/
  docker-compose.yml
  .env.example
  openapi.json
```

### 3.3 分层约定

- `route`：参数解析、鉴权、调用 service、返回 DTO；不写业务规则
- `service`：业务规则（价格、库存、状态机）、事务边界
- `repository`（可选）：Prisma 查询封装；小项目可直接在 service 中使用 Prisma
- 纯函数优先：`pricing.ts`、`order-state.ts` 可单元测试，避免把金额规则散落在路由里
- 所有金额使用 **整数分**（`*_cents BIGINT/INT`），禁止数据库浮点金额

## 4. 数据模型

### 4.1 实体关系概览

```text
categories 1─n subcategories
categories 1─n products ─n product_images
products 1─n variant_groups ─n variant_options
products 1─n product_specs / product_highlights / product_details
products 1─n reviews
users 1─n addresses
users 1─n orders 1─n order_items
orders 1─n order_status_logs
carts 1─n cart_items（user_id 可空，游客用 anonymous_id）
users 1─n verification_codes（按 target 关联，也可不建外键）
contact_messages 可选关联 user_id
```

### 4.2 字段设计要点

- **双语内容**：所有用户可见文案采用 `*_zh` / `*_en` 两列，接口根据 `Accept-Language` 返回 `name` 单字段，或返回 `{ zh, en }`；推荐 API 返回本地化后的字符串，减少前端分支
- **价格**：`price_cents` 当前售价，`compare_at_price_cents` 划线价（可空）；下单时保存价格快照
- **库存**：商品级 `stock` 用于列表/简单场景；有规格时以 `variant_options.stock` 为准，商品库存为可选汇总
- **规格**：`variant_key` 为稳定字符串（如 `color=cloud|size=200x230`），前后端共用；前端当前以 `productId::optionIds` 生成 key，接入后由后端返回 `variantKey`
- **评价**：`rating` 1–5，`status` 控制展示；显示名脱敏后存储或查询时脱敏
- **订单快照**：地址、商品名、规格、单价、SKU 都必须快照，避免商品改价/删除后订单失真
- **软删除**：商品、地址、评价使用 `deleted_at`；订单不可物理删除
- **时区**：数据库 `timestamptz`，API 使用 ISO 8601 UTC 字符串，前端本地化展示
- **货币**：固定 `CNY`，预留 `currency CHAR(3)` 便于扩展

### 4.3 PostgreSQL DDL（核心表）

> 可根据 Prisma schema 生成；以下为契约级参考，包含约束与索引。执行前需启用扩展：`CREATE EXTENSION IF NOT EXISTS pg_trgm;`。示例按阅读顺序排列，实际迁移时请先创建 `users` 再创建 `reviews`（或按注释移除该外键）。

```sql
CREATE TYPE product_status AS ENUM ('draft', 'active', 'archived');
CREATE TYPE order_status AS ENUM (
  'pending_payment', 'pending_shipment', 'pending_receipt', 'completed', 'cancelled'
);
CREATE TYPE payment_method AS ENUM ('online', 'cod');
CREATE TYPE delivery_method AS ENUM ('standard', 'express');
CREATE TYPE review_status AS ENUM ('pending', 'published', 'hidden');
CREATE TYPE message_status AS ENUM ('new', 'processing', 'resolved');

CREATE TABLE categories (
  id            BIGSERIAL PRIMARY KEY,
  slug          TEXT NOT NULL UNIQUE,
  name_zh       TEXT NOT NULL,
  name_en       TEXT NOT NULL,
  tagline_zh    TEXT NOT NULL DEFAULT '',
  tagline_en    TEXT NOT NULL DEFAULT '',
  icon          TEXT NOT NULL,
  sort_order    INT  NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE subcategories (
  id          BIGSERIAL PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  slug        TEXT NOT NULL,
  name_zh     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  UNIQUE (category_id, slug)
);

CREATE TABLE products (
  id                      BIGSERIAL PRIMARY KEY,
  sku                     TEXT NOT NULL UNIQUE,
  category_id             BIGINT NOT NULL REFERENCES categories(id),
  subcategory_id          BIGINT REFERENCES subcategories(id),
  name_zh                 TEXT NOT NULL,
  name_en                 TEXT NOT NULL,
  description_zh          TEXT NOT NULL DEFAULT '',
  description_en          TEXT NOT NULL DEFAULT '',
  spec_zh                 TEXT NOT NULL DEFAULT '',
  spec_en                 TEXT NOT NULL DEFAULT '',
  price_cents             INT  NOT NULL CHECK (price_cents >= 0),
  compare_at_price_cents  INT  CHECK (compare_at_price_cents IS NULL OR compare_at_price_cents >= price_cents),
  currency                CHAR(3) NOT NULL DEFAULT 'CNY',
  stock                   INT  NOT NULL DEFAULT 0 CHECK (stock >= 0),
  sales_count             BIGINT NOT NULL DEFAULT 0,
  badge                   TEXT,
  status                  product_status NOT NULL DEFAULT 'draft',
  rating                  NUMERIC(2,1) NOT NULL DEFAULT 0,
  review_count            INT NOT NULL DEFAULT 0,
  tags                    TEXT[] NOT NULL DEFAULT '{}',
  palette                 TEXT[] NOT NULL DEFAULT '{}',
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at              TIMESTAMPTZ
);
CREATE INDEX products_category_status_idx ON products (category_id, status) WHERE deleted_at IS NULL;
CREATE INDEX products_sales_idx ON products (sales_count DESC);
CREATE INDEX products_tags_gin_idx ON products USING GIN (tags);
CREATE INDEX products_name_trgm_idx ON products USING GIN (name_zh gin_trgm_ops); -- 需 pg_trgm

CREATE TABLE product_images (
  id         BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  alt_zh     TEXT NOT NULL DEFAULT '',
  alt_en     TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE variant_groups (
  id         BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  code       TEXT NOT NULL,
  name_zh    TEXT NOT NULL,
  name_en    TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE (product_id, code)
);

CREATE TABLE variant_options (
  id                BIGSERIAL PRIMARY KEY,
  group_id          BIGINT NOT NULL REFERENCES variant_groups(id) ON DELETE CASCADE,
  code              TEXT NOT NULL,
  label_zh          TEXT NOT NULL,
  label_en          TEXT NOT NULL,
  extra_price_cents INT NOT NULL DEFAULT 0 CHECK (extra_price_cents >= 0),
  stock             INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  sort_order        INT NOT NULL DEFAULT 0,
  UNIQUE (group_id, code)
);

CREATE TABLE product_specs (
  id         BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label_zh   TEXT NOT NULL,
  label_en   TEXT NOT NULL,
  value_zh   TEXT NOT NULL,
  value_en   TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE reviews (
  id           BIGSERIAL PRIMARY KEY,
  product_id   BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id      BIGINT, -- 可选 REFERENCES users(id) ON DELETE SET NULL；需先创建 users 表
  display_name TEXT NOT NULL,
  rating       SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  variant_text TEXT NOT NULL DEFAULT '',
  content      TEXT NOT NULL,
  status       review_status NOT NULL DEFAULT 'published',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX reviews_product_idx ON reviews (product_id, status, created_at DESC);

CREATE TABLE users (
  id            BIGSERIAL PRIMARY KEY,
  email         TEXT UNIQUE,
  phone         TEXT UNIQUE,
  display_name  TEXT NOT NULL DEFAULT '',
  status        TEXT NOT NULL DEFAULT 'active',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ,
  CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE TABLE verification_codes (
  id            BIGSERIAL PRIMARY KEY,
  target        TEXT NOT NULL,              -- 邮箱或手机号，统一小写/去空格
  channel       TEXT NOT NULL CHECK (channel IN ('email', 'sms')),
  purpose       TEXT NOT NULL DEFAULT 'login',
  code_hash     TEXT NOT NULL,              -- HMAC(code, pepper)
  expires_at    TIMESTAMPTZ NOT NULL,
  consumed_at   TIMESTAMPTZ,
  attempt_count INT NOT NULL DEFAULT 0,
  ip            INET,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX verification_target_idx ON verification_codes (target, purpose, created_at DESC);

CREATE TABLE addresses (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient   TEXT NOT NULL,
  phone       TEXT NOT NULL,
  province    TEXT NOT NULL,
  city        TEXT NOT NULL,
  district    TEXT NOT NULL,
  detail      TEXT NOT NULL,
  postal_code TEXT,
  is_default  BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);
CREATE INDEX addresses_user_idx ON addresses (user_id) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX addresses_one_default_idx ON addresses (user_id) WHERE is_default AND deleted_at IS NULL;
```

> `addresses_one_default_idx` 需要“设置默认”时在同一事务内先取消旧默认，避免唯一索引冲突。

```sql
CREATE TABLE carts (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  anonymous_id TEXT UNIQUE,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (user_id IS NOT NULL OR anonymous_id IS NOT NULL)
);

CREATE TABLE cart_items (
  id          BIGSERIAL PRIMARY KEY,
  cart_id     BIGINT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id  BIGINT NOT NULL REFERENCES products(id),
  variant_key TEXT NOT NULL,
  option_ids  TEXT[] NOT NULL DEFAULT '{}',
  quantity    INT NOT NULL CHECK (quantity > 0),
  selected    BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cart_id, product_id, variant_key)
);

CREATE TABLE orders (
  id                  BIGSERIAL PRIMARY KEY,
  order_no            TEXT NOT NULL UNIQUE,
  user_id             BIGINT NOT NULL REFERENCES users(id),
  status              order_status NOT NULL,
  goods_amount_cents  INT NOT NULL CHECK (goods_amount_cents >= 0),
  shipping_fee_cents  INT NOT NULL DEFAULT 0 CHECK (shipping_fee_cents >= 0),
  discount_cents      INT NOT NULL DEFAULT 0 CHECK (discount_cents >= 0),
  total_amount_cents  INT NOT NULL CHECK (total_amount_cents >= 0),
  currency            CHAR(3) NOT NULL DEFAULT 'CNY',
  delivery_method     delivery_method NOT NULL,
  payment_method      payment_method NOT NULL,
  note                TEXT,
  address_snapshot    JSONB NOT NULL,
  idempotency_key     TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at             TIMESTAMPTZ,
  shipped_at          TIMESTAMPTZ,
  completed_at        TIMESTAMPTZ,
  cancelled_at        TIMESTAMPTZ,
  UNIQUE (user_id, idempotency_key)
);
CREATE INDEX orders_user_idx ON orders (user_id, created_at DESC);
CREATE INDEX orders_status_idx ON orders (status, created_at DESC);

CREATE TABLE order_items (
  id               BIGSERIAL PRIMARY KEY,
  order_id         BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id       BIGINT REFERENCES products(id) ON DELETE SET NULL,
  sku_snapshot     TEXT NOT NULL,
  name_zh_snapshot TEXT NOT NULL,
  name_en_snapshot TEXT NOT NULL,
  spec_zh_snapshot TEXT NOT NULL DEFAULT '',
  spec_en_snapshot TEXT NOT NULL DEFAULT '',
  option_snapshot  JSONB NOT NULL DEFAULT '[]',
  unit_price_cents INT NOT NULL CHECK (unit_price_cents >= 0),
  quantity         INT NOT NULL CHECK (quantity > 0),
  subtotal_cents   INT NOT NULL CHECK (subtotal_cents >= 0)
);
CREATE INDEX order_items_order_idx ON order_items (order_id);

CREATE TABLE order_status_logs (
  id          BIGSERIAL PRIMARY KEY,
  order_id    BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status order_status,
  to_status   order_status NOT NULL,
  note        TEXT,
  actor       TEXT NOT NULL DEFAULT 'system',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE contact_messages (
  id         BIGSERIAL PRIMARY KEY,
  user_id    BIGINT REFERENCES users(id) ON DELETE SET NULL,
  name       TEXT NOT NULL,
  contact    TEXT NOT NULL,
  topic      TEXT NOT NULL,
  message    TEXT NOT NULL,
  status     message_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX contact_messages_status_idx ON contact_messages (status, created_at DESC);
```

其他可选表：`banners`、`policies`、`payments`、`sessions`（Refresh Token 轮换）、`admin_users`、`audit_logs`。若内容页保持静态，可只在前端维护。

### 4.4 种子数据要求

`prisma/seed.ts` 应与前端演示数据保持一致，便于联调：

- 8 个分类，slug 与前端完全一致；每类 3 个子分类
- 24 个 SKU：`hyg-home-01`、`hyg-digital-02` 等
- 每个商品 3 条亮点、4–6 条参数、1–4 张图；图片可先用占位服务或本地静态文件
- 每个商品 6 条评价，评分 4/5 混合，展示名脱敏（`林**` 等）
- `tags` 至少包含：`featured` ×4、`popular` ×4、`home-living` ×4
- 演示用户 1 个（邮箱 `demo@haowuyigou.example`），预置 2 个地址
- 演示订单可在 seed 中创建 2–3 条覆盖不同状态，便于前端列表调试

### 4.5 Prisma 关系提示

- `Product` 与 `VariantGroup`、`VariantOption` 用级联删除；订单明细不级联删除商品
- `Order.addressSnapshot` 使用 `Json`；金额全部 `Int`（分）
- `CartItem.optionIds` 使用 `TEXT[]`，存规格选项 `code`（如 `cloud`、`200x230`），与前端 `optionIds` 一致；不要存数据库自增 ID
- `Product.tags`、`palette` 可用 `String[]`；PostgreSQL GIN 索引支持数组查询

## 5. API 通用约定

### 5.1 基地址与版本

- Base URL：`https://api.example.com/api/v1`
- 所有请求与响应使用 `Content-Type: application/json; charset=utf-8`
- 版本通过路径 `/v1`；不兼容变更升 `/v2`
- 前端通过 `VITE_API_BASE_URL` 配置，不在代码中硬编码域名

### 5.2 语言与本地化

- 请求头 `Accept-Language: zh-CN` 或 `en-US`；缺省 `zh-CN`
- v1 商品/分类等资源返回双语对象（与现有前端 `LocaleText` 对齐），示例：

```json
{ "zh": "家居日用", "en": "Home & Living" }
```

- 后续若改为本地化单语字符串，可通过 `?lang=zh` 或新增 `/v2` 渐进迁移；前端 i18n 层只需改 `tx()` 的取值方式
- 金额不使用本地化字符串，统一返回整数分与格式化后的展示字符串（可选）：`{"priceCents":19900,"price":"¥199.00"}`

### 5.3 成功响应结构

```json
{
  "data": {},
  "meta": {
    "requestId": "req_01J8Z3K9W6",
    "page": 1,
    "pageSize": 12,
    "total": 24,
    "totalPages": 2
  }
}
```

- 创建成功返回 `201`，`data` 为完整资源
- 删除成功返回 `204` 无响应体
- 列表接口必须返回 `meta.page/pageSize/total/totalPages`
- 时间统一 ISO 8601 UTC：`2025-12-06T10:21:00.000Z`

### 5.4 错误响应结构

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请求参数不合法",
    "details": [
      { "field": "phone", "message": "请输入有效的 11 位手机号" }
    ],
    "requestId": "req_01J8Z3K9W6"
  }
}
```

| HTTP | code | 场景 |
| --- | --- | --- |
| 400 | `BAD_REQUEST` | JSON 解析失败、参数类型错误 |
| 401 | `UNAUTHORIZED` / `CODE_INVALID` | 未登录、验证码错误或过期 |
| 403 | `FORBIDDEN` | 访问他人订单/地址、后台权限不足 |
| 404 | `NOT_FOUND` | 商品/订单/地址不存在 |
| 409 | `CONFLICT` / `OUT_OF_STOCK` | 重复提交、库存不足、状态不允许 |
| 422 | `VALIDATION_ERROR` | 字段校验失败 |
| 429 | `RATE_LIMITED` | 验证码/登录/留言频率过高 |
| 500 | `INTERNAL_ERROR` | 未处理异常（不暴露堆栈） |

错误文案应可直接展示给用户；`details[].field` 与前端表单字段名对应（`name`、`phone`、`region`、`detail`、`postal`、`agree`）。

### 5.5 分页、排序与筛选

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `page` | int ≥1 | 1 | 页码 |
| `pageSize` | int 1–48 | 12 | 列表分页大小 |
| `sort` | enum | `recommended` | `recommended` / `sales` / `price_asc` / `price_desc` |
| `q` | string ≤80 | — | 搜索：名称/描述/SKU 模糊匹配 |
| `category` | slug | — | 一级分类 |
| `subcategory` | slug | — | 子分类 |
| `minPrice` / `maxPrice` | decimal 元 | — | 价格区间（服务端转分） |
| `inStock` | bool | false | 仅看有货 |

排序白名单必须在服务端校验，禁止把 `sort` 拼进 SQL。

### 5.6 幂等、限流与缓存

- 下单接口必须支持 `Idempotency-Key` 请求头（UUID）；同一用户 + key 返回同一订单，避免重复扣库存
- 验证码发送：每目标 60 秒 1 次、每小时 5 次；同一 IP 每小时 20 次
- 登录尝试：每目标 10 分钟最多 10 次；验证码错误 5 次后作废
- 留言：每 IP 每小时 5 条，内容长度 10–500
- 商品列表可设置 `Cache-Control: public, max-age=60, stale-while-revalidate=300`
- 商品详情可用 ETag；库存与价格必须短缓存或不缓存

### 5.7 认证头

```http
Authorization: Bearer <accessToken>
Accept-Language: zh-CN
X-Request-Id: <optional client request id>
Idempotency-Key: <uuid>              # 仅下单
```

Refresh Token 放 `HttpOnly; Secure; SameSite=Lax` Cookie，路径 `/api/v1/auth`；Access Token 仅保存在内存或短期存储，不写 localStorage。

## 6. 接口清单与契约

### 6.1 认证

#### POST `/auth/codes` 发送验证码

```json
{ "target": "lin@example.com", "channel": "email" }
```

- `channel`: `email` | `sms`；`target` 按渠道校验格式
- 成功 `200`：`{ "data": { "expiresIn": 300, "resendAfter": 60 } }`
- 生产环境不返回验证码；开发/测试环境可返回 `devCode` 便于联调
- 发送动作异步调用邮件/短信供应商；失败返回 `502 PROVIDER_ERROR`，不暴露内部错误
- 同一目标 60 秒内重复请求返回 `429 RATE_LIMITED`，并带 `retryAfter`

#### POST `/auth/sessions` 验证码登录/注册

```json
{ "target": "lin@example.com", "channel": "email", "code": "123456" }
```

成功 `200`：

```json
{
  "data": {
    "accessToken": "eyJ...",
    "expiresIn": 900,
    "user": {
      "id": "usr_01J8...",
      "account": "l***@example.com",
      "type": "email",
      "name": "lin",
      "addresses": []
    }
  }
}
```

- 首次登录自动创建用户；不要求密码
- 验证码验证成功后立即标记 `consumed_at`；同一验证码不可复用
- 失败返回 `401 CODE_INVALID`；超过尝试次数返回 `429`
- 同时设置 Refresh Cookie；登录响应不返回 Refresh Token 明文

#### POST `/auth/refresh`

- 从 Cookie 读取 Refresh Token，轮换后返回新的 Access Token 与 Cookie
- 旧 Refresh Token 立即失效（检测重放时撤销整条会话链）
- 失败 `401 UNAUTHORIZED`

#### POST `/auth/logout`

- 撤销当前 Refresh 会话、清 Cookie；返回 `204`

#### GET `/me`

- 需要登录；返回当前用户资料与地址列表
- 地址字段与前端 `Address` 对齐：

```json
{
  "id": "addr_01",
  "name": "林小满",
  "phone": "13800138000",
  "province": "浙江省",
  "city": "杭州市",
  "district": "西湖区",
  "detail": "文三路 90 号 5 幢 302",
  "postalCode": "310012",
  "isDefault": true
}
```

#### PATCH `/me`

- 可选：更新显示名、语言偏好；不接受直接修改手机号/邮箱（需重新验证）

### 6.2 地址

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/addresses` | 当前用户地址列表（默认地址在前） |
| POST | `/addresses` | 新增地址；成功后返回地址 |
| PATCH | `/addresses/:id` | 修改地址；只能操作自己的地址 |
| DELETE | `/addresses/:id` | 软删除 |
| POST | `/addresses/:id/default` | 设为默认（事务内取消旧默认） |

新增地址请求：

```json
{
  "name": "林小满",
  "phone": "13800138000",
  "province": "浙江省",
  "city": "杭州市",
  "district": "西湖区",
  "detail": "文三路 90 号 5 幢 302",
  "postalCode": "310012",
  "isDefault": true
}
```

校验：姓名 1–30；手机号 `^1[3-9]\d{9}$`；省/市/区非空且属于受支持地区；详细地址 5–120；邮编可空或 6 位数字。

### 6.3 分类、商品与评价

#### GET `/categories`

返回分类树（含子分类与图标、配色）：

```json
{
  "data": [
    {
      "slug": "home",
      "name": { "zh": "家居日用", "en": "Home & Living" },
      "tagline": { "zh": "床品、收纳与厨房好物", "en": "Bedding, storage and kitchen essentials" },
      "icon": "home",
      "palette": ["#f7ede2", "#ead8c2", "#a97c52"],
      "subcategories": [
        { "slug": "bedding", "name": { "zh": "床品织物", "en": "Bedding & Textiles" } }
      ]
    }
  ]
}
```

#### GET `/banners`

- 返回首页轮播：`id`、`eyebrow/title/subtitle/cta`（双语）、`to`、`theme`、`icon`、`chips`
- 支持运营后台排序与上下线；前端失败时可回退静态轮播

#### GET `/products`

查询参数见 5.5。示例：

```http
GET /products?category=home&subcategory=bedding&minPrice=100&maxPrice=300&inStock=true&sort=price_asc&page=1&pageSize=12
```

返回：

```json
{
  "data": [
    {
      "id": "hyg-home-01",
      "sku": "HYG-HOME-01",
      "name": { "zh": "云朵四季被", "en": "Cloud All-Season Quilt" },
      "category": "home",
      "subcategory": "bedding",
      "priceCents": 19900,
      "compareAtPriceCents": 29900,
      "stock": 120,
      "sales": 1860,
      "rating": 4.7,
      "reviewCount": 6,
      "badge": "self",
      "spec": { "zh": "200×230cm · 羽丝绒", "en": "200×230 cm · Down alternative" },
      "description": { "zh": "柔软亲肤的四季被……", "en": "A soft all-season quilt……" },
      "highlights": [{ "zh": "亲肤磨毛面料", "en": "Soft brushed fabric" }],
      "tags": ["featured"],
      "palette": ["#f7ede2", "#ead8c2", "#a97c52"],
      "primaryImage": {
        "url": "/images/hyg-home-01.webp",
        "alt": { "zh": "云朵四季被", "en": "Cloud quilt" }
      }
    }
  ],
  "meta": { "page": 1, "pageSize": 12, "total": 3, "totalPages": 1, "requestId": "req_..." }
}
```

- 列表不返回 `details`、`reviews`、完整 `specs`，控制响应体积
- `priceCents` 为权威金额；可同时返回 `price` 展示字符串，避免前端重复格式化
- 搜索使用 `pg_trgm` 或 PostgreSQL 全文检索；无结果返回空数组而非 404

#### GET `/products/:idOrSku`

- 支持 SKU 或站内 ID
- 返回详情：描述、亮点、全部规格组/选项、参数、详情段落、配色、图片
- 下架商品返回 `404 PRODUCT_NOT_FOUND`；已下单用户仍可通过订单快照查看

#### GET `/products/:id/reviews`

| 参数 | 说明 |
| --- | --- |
| `rating` | 1–5，可选 |
| `page` / `pageSize` | 默认 1 / 5 |
| `withSummary` | `true` 时额外返回评分分布 |

```json
{
  "data": {
    "summary": {
      "rating": 4.7,
      "total": 6,
      "distribution": { "5": 4, "4": 2, "3": 0, "2": 0, "1": 0 }
    },
    "items": [
      {
        "id": "rev_01",
        "user": { "zh": "林**", "en": "Lin**" },
        "rating": 5,
        "date": "2025-11-20T00:00:00.000Z",
        "variant": { "zh": "云朵白 / 200×230cm", "en": "Cloud White / 200×230 cm" },
        "content": { "zh": "包装很仔细……", "en": "Well packed……" }
      }
    ]
  },
  "meta": { "page": 1, "pageSize": 5, "total": 6, "totalPages": 2 }
}
```

#### GET `/policies/:slug`

- `privacy` / `terms` / `aftersales`
- 返回 `title`、`intro`、`updated`、`sections[]`（含 `id`、`heading`、`paragraphs`、`bullets`），结构与前端 `PolicyDoc` 对齐
- 若保持静态页面，可暂不实现

### 6.4 购物车

游客购物车可继续保留在前端；登录后调用合并接口。若需要跨设备同步，实现以下接口。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/cart` | 获取购物车（含商品快照摘要、选中状态、金额） |
| POST | `/cart/items` | 加入商品：`{ productId, optionIds, quantity }` |
| PATCH | `/cart/items/:itemId` | 修改数量/选中：`{ quantity?, selected? }` |
| PUT | `/cart/selection` | 全选/全不选：`{ selected: boolean }` |
| DELETE | `/cart/items/:itemId` | 删除单项 |
| DELETE | `/cart` | 清空 |
| POST | `/cart/merge` | 登录后合并游客购物车：`{ items: [{productId, optionIds, quantity}] }` |

- 服务端重算价格与库存，不信任客户端金额
- 加购时校验规格组合存在、商品上架、库存足够；冲突返回 `409 OUT_OF_STOCK` 或 `422 INVALID_VARIANT`
- 同一商品 + 规格合并数量，上限为库存；返回完整购物车或变更行
- 购物车不锁库存；下单时才扣减

### 6.5 订单

#### POST `/orders` 创建订单

请求头：`Idempotency-Key: <uuid>`

```json
{
  "items": [
    { "productId": "hyg-home-01", "optionIds": ["cloud", "200x230"], "quantity": 2 }
  ],
  "addressId": "addr_01",
  "delivery": "standard",
  "payment": "online",
  "note": "工作日送达"
}
```

或直接传地址快照（游客/单次下单）：

```json
{
  "items": [{ "productId": "hyg-digital-01", "optionIds": ["white", "cn"], "quantity": 1 }],
  "address": {
    "name": "林小满",
    "phone": "13800138000",
    "province": "浙江省",
    "city": "杭州市",
    "district": "西湖区",
    "detail": "文三路 90 号 5 幢 302",
    "postalCode": "310012"
  },
  "delivery": "express",
  "payment": "online"
}
```

成功 `201` 返回订单 DTO（结构见下）。服务端必须：

1. 校验登录、地址归属、商品上架、规格组合、数量 1–99；
2. 在事务内锁定/扣减库存（`stock >= qty` 条件更新或 `FOR UPDATE`）；
3. 使用数据库价格重算 `goodsAmountCents`、`shippingFeeCents`、`discountCents`、`totalAmountCents`；
4. 保存地址与商品快照、状态日志；
5. 在线支付：状态 `pending_payment`，返回支付所需信息（演示环境返回 `paymentMode: "simulated"`）；
6. 货到付款：状态 `pending_shipment`；
7. 删除/清理已下单的购物车行（服务端购物车场景）。

失败：`409 OUT_OF_STOCK`（附 `productId`、`available`）、`422 VALIDATION_ERROR`、`409 CONFLICT`（幂等键重复返回已有订单）。

订单 DTO：

```json
{
  "data": {
    "id": "ord_01J8...",
    "orderNo": "HYG20251206123456",
    "status": "pending_payment",
    "items": [
      {
        "productId": "hyg-home-01",
        "name": { "zh": "云朵四季被", "en": "Cloud All-Season Quilt" },
        "spec": { "zh": "200×230cm · 羽丝绒", "en": "200×230 cm" },
        "optionLabels": [{ "zh": "云朵白", "en": "Cloud White" }],
        "unitPriceCents": 19900,
        "quantity": 2,
        "subtotalCents": 39800
      }
    ],
    "goodsTotalCents": 39800,
    "shippingFeeCents": 0,
    "discountCents": 0,
    "totalCents": 39800,
    "address": {
      "name": "林小满",
      "phone": "13800138000",
      "province": "浙江省",
      "city": "杭州市",
      "district": "西湖区",
      "detail": "文三路 90 号 5 幢 302"
    },
    "delivery": "standard",
    "payment": "online",
    "note": "工作日送达",
    "createdAt": "2025-12-06T10:21:00.000Z",
    "timeline": [{ "key": "created", "at": "2025-12-06T10:21:00.000Z" }]
  }
}
```

#### 其他订单接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/orders?status=&page=&pageSize=` | 当前用户订单列表，按创建时间倒序 |
| GET | `/orders/:orderNo` | 订单详情；仅本人或管理员 |
| POST | `/orders/:orderNo/pay` | 演示支付/支付结果确认；只允许 `pending_payment` |
| POST | `/orders/:orderNo/cancel` | `pending_payment` / `pending_shipment` 可取消，恢复库存 |
| POST | `/orders/:orderNo/confirm-receipt` | `pending_receipt` → `completed` |
| POST | `/admin/orders/:orderNo/ship` | 后台发货；`pending_shipment` → `pending_receipt` |

- `pay` 在正式环境应由支付回调触发，前端不可直接改状态；演示环境可开放，但需标记 `paymentMode: "simulated"` 并写日志
- 取消/支付/发货/收货均写 `order_status_logs`，并在订单 DTO 中以 `timeline` 返回
- 列表筛选 `status` 支持 `all` 或五种状态；前端「全部」建议包含已取消
- 订单列表仅返回摘要（首件商品图/名、件数、总额、状态、时间），详情返回完整快照

### 6.6 联系表单与内容

#### POST `/contact-messages`

```json
{
  "name": "林小满",
  "contact": "lin@example.com",
  "topic": "order",
  "message": "订单 HYG20251206123456 想修改收货地址，请问可以吗？"
}
```

- 无需登录；登录用户自动关联 `user_id`
- `topic`: `order` | `delivery` | `return` | `invoice` | `other`
- 校验：姓名 1–30；联系方式为手机号或邮箱；留言 10–500 字
- 返回 `201 { data: { id, createdAt } }`
- 管理端：`GET /admin/contact-messages?status=`、`PATCH /admin/contact-messages/:id`

#### GET `/health`

- 供探针使用：`{ "data": { "status": "ok", "version": "1.0.0", "db": "up", "redis": "up" } }`
- 不返回敏感配置

## 7. 认证与安全设计

### 7.1 验证码登录流程

```text
1. 前端 POST /auth/codes {target, channel}
2. 服务端校验格式/频率 → 生成 6 位数字 → HMAC-SHA256(code, pepper) 入库
3. 通过邮件/短信供应商发送；TTL 5 分钟，重发间隔 60 秒
4. 前端 POST /auth/sessions {target, channel, code}
5. 服务端取最近未消费验证码：校验过期、尝试次数、HMAC 常量时间比较
6. 成功：标记 consumed_at；按 target upsert 用户；签发 Access + Refresh
7. 失败：attempt_count+1；超过 5 次作废并返回 429
```

实现要求：

- 验证码只存哈希，日志中不得出现明文；开发环境 `devCode` 仅在 `NODE_ENV !== 'production'` 返回
- 手机号/邮箱标准化：邮箱小写、去空格；手机号去空格/连字符
- 验证码校验使用 `crypto.timingSafeEqual`
- 登录成功与失败都记录审计（IP、UA、目标脱敏、结果），但不得记录验证码
- 同一邮箱与手机号分别视为不同账号；后续可提供绑定流程

### 7.2 会话

- Access Token：JWT，HS256/EdDSA，`sub=userId`，`jti`，`exp=15m`；载荷不含敏感信息
- Refresh Token：随机 256bit，哈希后存 `sessions` 表；Cookie `HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth`
- 刷新时轮换：旧 token 立即失效；检测到已用 token 重放 → 撤销该用户全部会话
- 前端 401 时只尝试一次刷新，失败则清空登录态并跳转登录
- 登出撤销当前会话；可选「登出所有设备」

### 7.3 输入与输出安全

- 所有请求体/查询参数用 Zod 校验；拒绝未知字段（`strict`）
- 输出 DTO 白名单字段，避免泄漏 `password_hash`、内部 ID 等
- 搜索参数转义/使用参数化查询；禁止拼接 SQL、排序字段必须白名单
- 富文本（商品详情）需白名单 HTML 清洗（如 DOMPurify 服务端等价库）
- 限流：验证码、登录、留言、下单接口；Redis 滑动窗口
- CORS：仅允许 `WEB_ORIGIN` 配置的域名；携带 Cookie 时不能使用 `*`
- 安全响应头：`X-Content-Type-Options: nosniff`、`Referrer-Policy`、HSTS（HTTPS）
- 日志脱敏：手机号/邮箱中间掩码，不记录 token、验证码、完整地址
- 图片上传：限制类型/大小、随机文件名、病毒扫描（如接入对象存储）
- 管理端独立鉴权（角色 `admin`），所有写操作审计

## 8. 订单状态机、库存与金额规则

### 8.1 状态机

```text
                  pay success
pending_payment ───────────────▶ pending_shipment ── ship ──▶ pending_receipt
       │                                  │                          │
       │ cancel                           │ cancel                   │ confirm receipt
       ▼                                  ▼                          ▼
   cancelled                          cancelled                  completed

（货到付款）创建即进入 pending_shipment
```

| 当前状态 | 动作 | 下一状态 | 允许角色 | 副作用 |
| --- | --- | --- | --- | --- |
| `pending_payment` | 支付成功 | `pending_shipment` | 支付回调/系统（演示：本人） | 写 `paid_at`、状态日志 |
| `pending_payment` | 取消 | `cancelled` | 本人/管理员 | 恢复库存、写 `cancelled_at` |
| `pending_shipment` | 发货 | `pending_receipt` | 管理员 | 写 `shipped_at`、运单号（可选） |
| `pending_shipment` | 取消 | `cancelled` | 本人/管理员 | 恢复库存、写 `cancelled_at` |
| `pending_receipt` | 确认收货 | `completed` | 本人 | 写 `completed_at` |
| `completed` / `cancelled` | 任意 | — | — | 返回 `409 INVALID_STATE` |

实现建议：`order-state.ts` 导出 `canTransition(from, action)` 与 `applyTransition`，路由与后台共用；禁止在多个地方手写 if 链。

```ts
type OrderAction = 'pay' | 'ship' | 'confirmReceipt' | 'cancel';

const transitions: Record<OrderAction, { from: OrderStatus[]; to: OrderStatus; timeField?: string }> = {
  pay: { from: ['pending_payment'], to: 'pending_shipment', timeField: 'paidAt' },
  ship: { from: ['pending_shipment'], to: 'pending_receipt', timeField: 'shippedAt' },
  confirmReceipt: { from: ['pending_receipt'], to: 'completed', timeField: 'completedAt' },
  cancel: { from: ['pending_payment', 'pending_shipment'], to: 'cancelled', timeField: 'cancelledAt' },
};
```

### 8.2 库存

- 下单扣库存；取消/超时未支付释放库存
- 推荐条件更新，避免超卖：

```sql
UPDATE variant_options
SET stock = stock - $qty
WHERE id = $optionId AND stock >= $qty
RETURNING stock;
-- 影响行数为 0 → 抛出 OUT_OF_STOCK，事务回滚
```

- 多商品订单：按固定顺序（如 `productId` 升序）锁定，降低死锁概率
- 若使用商品级库存，则更新 `products.stock`；有规格时同时校验明细库存
- 超时未支付：定时任务每 5 分钟取消创建超过 30 分钟的 `pending_payment` 订单并恢复库存（或支付回调先到则跳过）
- 库存预占（可选）：高并发场景可建 `inventory_reservations`，下单锁 15 分钟，支付后转扣减

### 8.3 金额与运费

前端与后端使用同一规则（`src/utils/shipping.ts`）：

| 配送方式 | 运费 | 免邮门槛 |
| --- | --- | --- |
| `standard` | ¥8（800 分） | 商品金额 ≥ ¥99（9900 分） |
| `express` | ¥15（1500 分） | 商品金额 ≥ ¥299（29900 分） |

```ts
function calcShipping(method: DeliveryMethod, goodsTotalCents: number): number {
  const rule = method === 'express'
    ? { fee: 1500, freeThreshold: 29900 }
    : { fee: 800, freeThreshold: 9900 };
  return goodsTotalCents >= rule.freeThreshold ? 0 : rule.fee;
}

totalCents = goodsTotalCents + shippingFeeCents - discountCents;
```

- 商品单价 = 基础价 + 规格加价（`extra_price_cents`），服务端计算
- 数量上限 99；单品库存不足直接拒绝整单
- 优惠本期为 0；接入优惠券后，`discountCents` 由优惠服务计算并快照
- 金额以分计算，避免浮点误差；展示层用 `Intl.NumberFormat` 格式化为 `¥199.00`
- 下单后商品改价不影响既有订单；订单详情始终使用快照

### 8.4 下单事务伪代码

```ts
await prisma.$transaction(async (tx) => {
  const existing = await tx.order.findUnique({
    where: { userId_idempotencyKey: { userId, idempotencyKey } },
  });
  if (existing) return existing;

  const address = addressId
    ? await tx.address.findFirst({ where: { id: addressId, userId, deletedAt: null } })
    : normalizeAddress(body.address);
  if (!address) throw new AppError('INVALID_ADDRESS', 422);

  const lines = await resolveLines(tx, body.items); // 校验上架/规格/库存，读取价格
  const goodsTotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const shippingFeeCents = calcShipping(body.delivery, goodsTotalCents);

  for (const line of lines.sort(byProductId)) {
    await decrementStock(tx, line); // 条件更新，失败抛 OUT_OF_STOCK
  }

  const order = await tx.order.create({
    data: {
      orderNo: generateOrderNo(),
      userId,
      status: body.payment === 'online' ? 'pending_payment' : 'pending_shipment',
      goodsAmountCents: goodsTotalCents,
      shippingFeeCents,
      totalAmountCents: goodsTotalCents + shippingFeeCents,
      deliveryMethod: body.delivery,
      paymentMethod: body.payment,
      addressSnapshot: address,
      idempotencyKey,
      items: { create: lines.map(toOrderItemSnapshot) },
      statusLogs: { create: { toStatus: initialStatus, actor: 'user' } },
    },
    include: { items: true, statusLogs: true },
  });

  await tx.cartItem.deleteMany({ where: { cart: { userId }, id: { in: cartItemIds } } });
  return order;
});
```

- `generateOrderNo()`：`HYG + YYYYMMDD + 6 位随机/序列`，数据库唯一约束兜底重试
- 幂等键：前端在进入结算页时生成 UUID，提交失败重试复用；成功后清空
- 支付回调需幂等：按 `paymentId/transactionNo` 唯一，重复回调直接返回成功

### 8.5 并发与一致性测试点

- 同一商品库存 1，两个用户同时下单：仅一个成功，另一个 `409 OUT_OF_STOCK`
- 同一幂等键连续提交 10 次：只创建 1 个订单，库存只扣 1 次
- 支付回调重复 10 次：订单只从 `pending_payment` 迁移一次
- 取消与支付并发：使用行锁/`UPDATE ... WHERE status = ...` 保证只有一个动作成功
- 超时取消任务与支付回调并发：以状态条件更新为准

## 9. 前端接入方案

### 9.1 环境变量

前端新增 `.env.example`：

```bash
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_USE_MOCK=false
```

- 开发默认仍可走本地 mock；`VITE_USE_MOCK=true` 时使用现有 `src/data`
- 生产构建必须注入真实 API 地址；不要提交 `.env.local`

### 9.2 API 客户端建议

新增 `src/lib/api.ts`，统一处理 baseURL、语言头、token、刷新、错误解析：

```ts
let accessToken: string | null = null;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': localStorage.getItem('hyg.lang.v1') === 'en' ? 'en-US' : 'zh-CN',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...init.headers,
    },
  });

  if (response.status === 401) {
    const refreshed = await refreshSession(); // 仅尝试一次，避免死循环
    if (refreshed) return request<T>(path, init);
    throw new ApiError('UNAUTHORIZED', '请重新登录', 401);
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(payload?.error?.code ?? 'INTERNAL_ERROR', payload?.error?.message ?? '请求失败', response.status, payload?.error?.details);
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T).data;
}
```

- `POST` 请求失败不自动重试（避免重复下单）；列表 GET 可指数退避重试 1–2 次
- 下单一律携带 `Idempotency-Key`；在结算页挂载时用 `crypto.randomUUID()` 生成
- 收到 `RATE_LIMITED` 时展示 `retryAfter` 秒数
- 语言切换后清空按语言缓存的商品列表，重新请求

### 9.3 Context 与页面改造映射

| 现有实现 | 改为 | 备注 |
| --- | --- | --- |
| `AuthContext.login()` 本地生成用户 | `POST /auth/codes` + `POST /auth/sessions` | Access 存内存；刷新页面先 `POST /auth/refresh` 再 `GET /me` |
| `AuthContext.logout()` 清 localStorage | `POST /auth/logout` + 清空内存态 | 同时清购物车合并标记 |
| `AuthContext.addAddress()` | `POST /addresses` 或下单时传地址 | 下单成功后可刷新地址列表 |
| `CartContext` localStorage | 游客保留；登录后 `POST /cart/merge` | 服务端返回重算后的购物车 |
| `OrderContext.createOrder()` | `POST /orders` | 金额/库存以服务端返回为准 |
| `OrderContext.payOrder()` | `POST /orders/:orderNo/pay` | 正式环境由支付回调驱动，前端只轮询 |
| `OrderContext.shipOrder()` | 删除前端按钮，仅后台 `POST /admin/orders/:orderNo/ship` | 演示环境可保留，但需标注 |
| `OrderContext.confirmReceipt()` | `POST /orders/:orderNo/confirm-receipt` | |
| `OrderContext.cancelOrder()` | `POST /orders/:orderNo/cancel` | 失败时刷新详情 |
| `getProductsByTag()` | `GET /products?tag=featured` 或首页聚合接口 | 首页可用 `/home` 聚合减少请求 |
| `searchProducts()` | `GET /products?q=` | 服务端分页 |
| 商品详情静态数据 | `GET /products/:id` + `/reviews` | 评价分页/筛选交给服务端 |
| 政策/FAQ 静态文件 | 保留静态或 `GET /policies/:slug` | FAQ 可放内容 CMS |
| 联系表单写 localStorage | `POST /contact-messages` | 保留本地草稿可选 |

### 9.4 类型与字段映射

建议后端 DTO 与前端类型保持同构，仅金额字段增加 `Cents`：

| 前端字段 | 服务端字段 | 转换 |
| --- | --- | --- |
| `Product.price` | `priceCents` | `price = priceCents / 100`（仅展示） |
| `Product.originalPrice` | `compareAtPriceCents` | 同上 |
| `Product.sales` | `salesCount` / `sales` | 直接映射 |
| `Product.reviewCount` | `reviewCount` | 直接映射 |
| `Product.category` | `category` slug | 直接映射 |
| `Product.variants` | `variants[].options[]` | `extraPriceCents` 用于计算单价 |
| `Order.goodsTotal` | `goodsTotalCents` | 展示转换 |
| `Order.shippingFee` | `shippingFeeCents` | 展示转换 |
| `Order.total` | `totalCents` | 展示转换 |
| `Order.address` | `address` | 字段一致 |
| `Order.timeline[].key` | `timeline[].key` | `created/paid/shipped/completed/cancelled` |
| `CartLine.optionIds` | `optionIds` | 服务端应校验组合 |
| `CartLine.key` | `variantKey` | 服务端返回，前端不再自行拼接 |

### 9.5 登录态启动流程

```text
App 启动
  → 读取内存 token（无）
  → POST /auth/refresh（Cookie 自动携带）
      ├─ 成功 → GET /me → 设置 user + token
      └─ 失败 → 游客态
  → 若 URL 为受保护页面（/checkout、/account/orders）且未登录 → /login?redirect=...
```

- 不要在首屏阻塞渲染：先渲染骨架/游客态，再异步恢复会话
- 刷新失败不要循环重试；只跳转一次登录
- `redirect` 参数仅允许站内路径，后端/前端都需校验（当前前端已实现）

### 9.6 加载、错误与空态

- 列表/详情：骨架屏或保留上一页数据 + `aria-busy`；失败展示重试按钮
- 加购/下单：按钮 loading + 禁用，防重复提交；失败保留表单内容
- 库存冲突：明确提示「库存不足」，提供返回购物车修改
- 429：倒计时展示，不自动重发
- 网络错误：统一 Toast + 可重试；不要吞掉错误

### 9.7 迁移步骤（建议按 PR 拆分）

1. 引入 `VITE_API_BASE_URL` 与 `api.ts`，保留 mock fallback
2. 分类/商品列表/详情/评价改为接口；图片字段替换 SVG 占位
3. 验证码登录 + 会话恢复；移除本地用户写入
4. 服务端购物车（可选）+ 游客合并
5. 地址、下单、支付/取消/收货；
6. 联系表单；清理订单/留言 localStorage 与演示按钮
7. 增加加载/错误态、埋点与 e2e

## 10. 部署、环境与运维

### 10.1 环境变量（后端）

```bash
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://hyg:hyg@localhost:5432/hyg?schema=public
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=change-me-32-bytes-minimum
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=30
CODE_PEPPER=change-me-code-pepper
CODE_TTL_SECONDS=300
CODE_RESEND_SECONDS=60
WEB_ORIGIN=http://localhost:5173
SMS_PROVIDER=console          # console | aliyun | tencent
EMAIL_PROVIDER=console        # console | ses | smtp
PAYMENT_MODE=simulated        # simulated | provider
ORDER_PAYMENT_TIMEOUT_MINUTES=30
LOG_LEVEL=info
```

- 启动时用 Zod 校验；缺少必填变量直接退出
- 密钥至少 32 字节，使用密钥管理服务注入；不得提交到 Git
- `SMS_PROVIDER=console` / `EMAIL_PROVIDER=console` 在开发环境把验证码打印到日志（生产禁止）
- `CORS_ORIGINS` 支持逗号分隔多域名（预发/生产）；携带 Cookie 时必须精确匹配

### 10.2 Docker Compose（开发）

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: hyg
      POSTGRES_PASSWORD: hyg
      POSTGRES_DB: hyg
    ports: ['5432:5432']
    volumes: ['pgdata:/var/lib/postgresql/data']
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U hyg']
      interval: 5s
      retries: 10
  redis:
    image: redis:7-alpine
    ports: ['6379:6379']
  api:
    build: .
    env_file: .env
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }
    ports: ['3000:3000']
    command: sh -c "pnpm prisma migrate deploy && pnpm prisma db seed && pnpm start"
volumes:
  pgdata:
```

生产建议：数据库托管（RDS/Cloud SQL）、Redis 托管、对象存储放商品图；API 用 Nginx/ALB 终止 TLS；前端 CDN 托管并配置 SPA fallback。

### 10.3 上线检查清单

- [ ] `prisma migrate deploy` 成功；回滚方案明确
- [ ] seed 仅在演示/测试环境执行
- [ ] `WEB_ORIGIN` 与前端域名一致，Cookie `Secure` 生效
- [ ] `/health` 与日志接入监控
- [ ] 验证码供应商模板与签名已备案/审核
- [ ] 支付回调地址公网可达且验签
- [ ] 数据库备份与恢复演练
- [ ] 限流阈值按真实流量调整
- [ ] 商品图片 CDN 与缓存头配置
- [ ] 订单号/幂等键唯一约束已建
- [ ] 静态站点 SPA fallback（所有前端路由回退 `index.html`）

## 11. 测试、可观测性与验收

### 11.1 测试分层

| 层级 | 工具 | 覆盖 |
| --- | --- | --- |
| 单元 | Vitest | 运费/总额、状态机、订单号、验证码哈希、DTO 映射 |
| 集成 | Vitest + Supertest + Testcontainers | 登录、下单事务、库存并发、取消恢复库存、幂等 |
| 端到端 | Playwright | 登录 → 加购 → 结算 → 支付 → 发货 → 收货；中英切换 |
| 契约 | OpenAPI 校验 | 响应结构、错误码、分页字段 |
| 负载 | k6 | 商品列表/详情读多写少；下单并发与库存 |

必测用例：

1. 验证码错误 5 次后作废；正确验证码只能使用一次
2. 同一幂等键重复下单只创建一个订单
3. 库存 1 时并发下单只有一个成功
4. 取消待付款/待发货订单恢复库存；已完成订单不可取消
5. 服务端金额与前端展示一致（含运费门槛边界 99/299）
6. 跨用户访问订单/地址返回 403
7. 搜索无结果返回空数组与 meta.total=0
8. 语言切换返回对应双语字段/文案

### 11.2 日志与指标

- 结构化 JSON 日志：`timestamp`、`level`、`requestId`、`route`、`status`、`durationMs`、`userId`（可空）、`ip`（脱敏）
- 不记录：验证码、token、Cookie、完整地址、支付敏感信息
- 指标：请求量/错误率/P95、下单成功率、库存冲突率、验证码发送/验证成功率、支付回调延迟
- 告警：5xx 比例、下单失败突增、库存负值（不应出现）、支付回调积压
- 追踪：OpenTelemetry 接入 HTTP/DB/Redis；错误上报 Sentry（脱敏）
- 审计：后台发货、订单取消、评价隐藏等写操作记录操作者与原因

### 11.3 验收标准（后端 MVP）

- 前端 12 个页面在真实接口下可用，关键路径无阻塞错误
- 金额、库存、状态由服务端权威计算，客户端无法篡改
- 登录/下单/取消/收货具备幂等与并发保护
- 错误响应可被前端直接展示；429 有明确重试信息
- OpenAPI 文档可访问，示例与实现一致
- 单元测试覆盖率 ≥ 70%（核心 lib ≥ 90%），关键集成用例全绿

## 12. 里程碑与范围

| 阶段 | 内容 | 产出 |
| --- | --- | --- |
| M1 | 工程脚手架、数据库迁移、分类/商品/评价只读接口、seed | 前端可浏览真实商品 |
| M2 | 验证码登录、会话恢复、地址 CRUD | 登录与地址可用 |
| M3 | 购物车（可选）、下单事务、库存扣减、订单列表/详情 | 可完成下单 |
| M4 | 模拟支付、取消、后台发货、确认收货、联系表单 | 全链路演示 |
| M5 | 限流、审计、监控、e2e、性能与安全加固 | 可上线 |

本期不做：

- 真实支付网关与退款（预留 `payments` 表与回调接口）
- 真实短信/邮件（用 console provider 开发）
- 物流轨迹、电子面单
- 优惠券/积分/会员等级
- 商品评价图片上传与审核后台 UI（接口可先保留）
- 推荐/搜索排序算法（先用规则排序）

## 附录 A：状态与时间线映射

前端 `status` / `timeline.key` 与后端完全一致：

| 前端值 | 含义 | 触发 |
| --- | --- | --- |
| `pending_payment` | 待付款 | 在线支付下单 |
| `pending_shipment` | 待发货 | 支付成功 / 货到付款下单 |
| `pending_receipt` | 待收货 | 后台发货 |
| `completed` | 已完成 | 用户确认收货 |
| `cancelled` | 已取消 | 用户/管理员取消 |
| `created` | 订单创建 | 下单 |
| `paid` | 支付完成 | 支付成功 |
| `shipped` | 商家发货 | 后台发货 |
| `completed`（时间线） | 订单完成 | 确认收货 |
| `cancelled`（时间线） | 订单取消 | 取消 |

## 附录 B：前端 localStorage 清理清单

接入后端后删除/调整：

- `hyg.auth.v1`：改为仅保留非敏感 UI 偏好；用户资料从 `/me` 获取
- `hyg.orders.v1`：停止写入，清理旧数据；订单来自 `/orders`
- `hyg.messages.v1`：停止写入，改为接口
- `hyg.cart.v1`：可保留游客购物车；登录后合并并清理
- `hyg.lang.v1`：保留；可选同步到用户偏好

注意：清理 localStorage 时不要误删语言偏好；提供一次性迁移逻辑并在 README 说明。

## 附录 C：前后端联调检查表

- [ ] 商品字段双语对象/金额分字段与前端类型一致
- [ ] 分类 slug、子分类 slug 与前端路由参数一致
- [ ] 订单状态、时间线 key、支付/配送枚举一致
- [ ] 错误码与表单字段名一致（`name`/`phone`/`region`/`detail`/`postal`/`agree`）
- [ ] 分页 meta 字段一致；空列表返回 `data: []`
- [ ] 登录 Cookie 路径/CORS/credentials 配置正确
- [ ] 429 返回 `retryAfter`，前端有倒计时
- [ ] 下单单据幂等键、库存冲突错误结构已对齐
- [ ] 图片 URL/CDN 可访问，alt 文案齐全
- [ ] 生产环境验证码不回显、不记录明文
```
