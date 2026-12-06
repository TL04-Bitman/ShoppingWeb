# 好物易购 · 后端服务

为 `haowu-yigou` 前端提供 REST API。技术栈：**Node.js + TypeScript + Fastify 5 + Prisma 6 + MySQL 8**。

> 详细的技术设计、数据模型与接口契约见仓库根目录 `docs/BACKEND.md`。本文档说明实际实现、启动方式与差异点。

## 1. 技术栈

| 层面 | 选型 |
| --- | --- |
| 运行时 | Node.js 20+（本机 24） |
| Web 框架 | Fastify 5 |
| ORM | Prisma 6 |
| 数据库 | MySQL 8.0（数据库名 `hyg`，UTF8MB4） |
| 校验 | Zod 3 |
| 认证 | JWT（Access 15 分钟 + Refresh 30 天，无状态） |
| 金额 | 一律整数分（`*_cents`） |

## 2. 目录结构

```text
backend/
  prisma/
    schema.prisma          # Prisma schema（MySQL）
    seed.ts                # 种子：复用前端 src/data，灌入 8 分类 / 24 商品 / 演示用户
  src/
    config/env.ts          # 环境变量
    lib/                   # prisma、errors、validate、auth、pricing、order-state、serializers 等
    data/static.ts         # 轮播静态数据
    routes/                # health / auth / me(地址) / catalog / cart / orders / contact / policies
    app.ts                 # Fastify 实例、CORS、错误处理
    server.ts              # 启动入口
  .env                     # 本地配置（已含 MySQL 账号）
  .env.example
```

## 3. 快速开始

```bash
cd backend

npm install            # 安装依赖

npm run prisma:generate  # 生成 Prisma Client
npm run prisma:push      # 建表（按 schema 同步 MySQL，需先创建 hyg 库）
npm run db:seed          # 灌入种子数据（8 分类 / 24 商品 / demo 用户）

npm run dev            # 开发模式（tsx watch，端口 3000）
# 或
npm run build          # 编译到 dist/
npm start              # 运行编译产物
```

数据库 `hyg` 已按 `.env` 中的 `DATABASE_URL` 连接；如使用不同账号，请修改 `backend/.env`。

## 4. API 概览

Base URL：`http://localhost:3000/api/v1`（`/health` 在根路径）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/health` | 健康检查 |
| GET | `/categories` | 分类树（含子分类） |
| GET | `/banners` | 首页轮播（静态） |
| GET | `/products` | 商品列表（分页/筛选/排序/搜索/tag） |
| GET | `/products/:idOrSku` | 商品详情 |
| GET | `/products/:id/reviews` | 商品评价（支持 `rating`/`withSummary`） |
| POST | `/auth/codes` | 发送验证码（**供应商留白**，见下） |
| POST | `/auth/sessions` | 验证码登录/注册 |
| POST | `/auth/refresh` | 刷新令牌 |
| POST | `/auth/logout` | 登出（无状态，204） |
| GET/PATCH | `/me` | 当前用户 / 更新显示名 |
| GET/POST | `/addresses` | 地址列表 / 新增 |
| PATCH/DELETE | `/addresses/:id` | 修改 / 软删除 |
| POST | `/addresses/:id/default` | 设为默认 |
| GET | `/cart` | 购物车 |
| POST | `/cart/items` | 加入购物车 |
| PATCH | `/cart/items/:itemId` | 改数量/选中 |
| PUT | `/cart/selection` | 全选/全不选 |
| DELETE | `/cart/items/:itemId` | 删除单项 |
| DELETE | `/cart` | 清空 |
| POST | `/cart/merge` | 合并游客购物车 |
| POST | `/orders` | 创建订单（需 `Idempotency-Key`） |
| GET | `/orders` | 订单列表（`status` 筛选） |
| GET | `/orders/:orderNo` | 订单详情 |
| POST | `/orders/:orderNo/pay` | 演示支付 |
| POST | `/orders/:orderNo/cancel` | 取消（恢复库存） |
| POST | `/orders/:orderNo/confirm-receipt` | 确认收货 |
| POST | `/admin/orders/:orderNo/ship` | 后台发货（演示未接鉴权） |
| POST | `/contact-messages` | 提交联系表单 |
| GET | `/policies/:slug` | 返回 501（内容页前端静态维护） |

响应统一为 `{ data, meta? }` 与 `{ error: { code, message, details?, retryAfter?, requestId } }`。

## 5. 短信 / 邮件验证码（留白）

按你的要求，短信与邮件验证码的**发送**部分暂未接入真实供应商，实现留白：

- `src/lib/passwordless.ts` 的 `sendCodeByChannel()` 为占位实现：
  - `SMS_PROVIDER=console` / `EMAIL_PROVIDER=console` 时仅把验证码打印到日志；
  - 非 `console` 时抛「尚未实现」错误，等待你提供真实发送方法后在此接入（阿里云/腾讯云短信、SES/SMTP 等）。
- 验证码的**生成、HMAC 存储、有效期、错误次数、一次性消费、60 秒重发限制**均已实现。
- 开发/测试环境 `POST /auth/codes` 会返回 `devCode`，便于联调；`NODE_ENV=production` 不返回、不打印明文。

## 6. 与 docs/BACKEND.md 的差异（实现取舍）

1. **数据库为 MySQL**（需求指定），DDL 由 Prisma schema 生成；数组字段（`tags`/`palette`/`optionIds` 等）用 `Json` 列，而非 PostgreSQL 的 `TEXT[]`。
2. **Refresh 会话为无状态 JWT**：未引入 `sessions` 表与 Cookie 轮换，`/auth/logout` 由前端丢弃令牌完成。需要更强的撤销/重放检测时再升级。
3. **验证码发送留白**（见第 5 节）。
4. **`/policies/:slug` 返回 501**：政策/FAQ 内容页继续由前端 `src/data/policies.ts` 静态维护。
5. **后台发货 `/admin/orders/:orderNo/ship` 未接管理端鉴权**：正式环境需校验 `admin` 角色。
6. **商品亮点/详情**以 `highlights`/`details` JSON 列存储，未拆独立表（原文档的 `product_highlights`/`product_details`）。
7. **商品列表在应用层过滤/排序/分页**：演示数据仅 24 条，逻辑清晰且避免 SQL 拼接；数据量上来后可下沉到 SQL。

## 7. 演示账号

- 邮箱登录：`demo@haowuyigou.example`（seed 已预置该用户 + 2 个地址）
- 验证码：见 `POST /auth/codes` 返回的 `devCode`（开发环境）

## 8. 联调提示

- 前端接入时设置 `VITE_API_BASE_URL=http://localhost:3000/api/v1`。
- 下单一律携带 `Idempotency-Key`（UUID），重试不会重复扣库存。
- 金额以 `*_cents` 为权威；展示字段 `price`/`goodsTotal` 等为元，仅用于展示。
