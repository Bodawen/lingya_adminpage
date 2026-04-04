# AISN 管理员模块开发文档

## 项目概述

AISN（AI职业规划助手）管理员模块是为微信小程序提供后台管理服务的Web应用系统。该系统负责用户管理、内容管理、测评问卷管理、数据分析、订单管理等核心功能。

## 技术栈

- **前端框架**: Vue 3 + TypeScript
- **UI组件库**: Element Plus
- **路由管理**: Vue Router 4
- **状态管理**: Pinia
- **构建工具**: Vite
- **样式预处理**: CSS Variables + SCSS

## 系统架构

```
adminpage/
├── src/
│   ├── components/          # 公共组件
│   ├── views/              # 页面组件
│   ├── router/             # 路由配置
│   ├── stores/             # 状态管理
│   ├── api/                # API接口
│   ├── types/              # TypeScript类型定义
│   ├── utils/              # 工具函数
│   ├── styles/             # 样式文件
│   └── config/             # 配置文件
├── docs/                   # 文档
├── scripts/                # 脚本文件
└── public/                 # 静态资源
```

## 路由系统

### 主要路由配置

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/login` | Login | 登录 | - | 管理员登录页面 |
| `/dashboard` | Dashboard | 仪表板 | DataBoard | 系统概览和快捷操作 |

### 用户管理模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/users` | Users | 用户列表 | User | 小程序用户管理 |
| `/users/distributors` | UsersDistributors | 分销商管理 | User | 分销商账户管理 |
| `/users/records` | UsersRecords | 测评记录 | Document | 用户测评历史记录 |

### 测评管理模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/questions/papers` | QuestionPapers | 测评问卷 | Document | 问卷创建和管理 |
| `/questions/dimensions` | QuestionDimensions | 维度管理 | List | 测评维度配置 |

### 数据管理模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/data/majors` | DataMajors | 专业数据管理 | School | 专业信息维护 |

### 报告管理模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/reports/templates` | ReportTemplates | 报告模板管理 | Document | 测评报告模板 |

### 内容管理模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/content/news` | News | 新闻管理 | Document | 新闻文章发布管理 |
| `/content/media` | Media | 媒体管理 | Picture | 图片视频资源管理 |

### 数据分析模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/analytics` | Analytics | 数据概览 | TrendCharts | 系统数据总览 |
| `/analytics/users` | AnalyticsUsers | 用户分析 | User | 用户行为分析 |
| `/analytics/tests` | AnalyticsTests | 测评分析 | Document | 测评数据分析 |
| `/analytics/revenue` | AnalyticsRevenue | 收入分析 | ShoppingCart | 收入统计分析 |

### 财务管理模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/finance/orders` | FinanceOrders | 订单管理 | ShoppingCart | 订单查看和处理 |

### 系统管理模块

| 路由路径 | 组件名称 | 页面标题 | 图标 | 描述 |
|---------|---------|---------|------|------|
| `/system/settings` | SystemSettings | 系统设置 | Setting | 系统参数配置 |
| `/system/wechat-sync` | WechatSync | 小程序同步 | Connection | 微信小程序数据同步 |
| `/system/admins` | SystemAdmins | 管理员管理 | User | 管理员账户管理 |
| `/system/roles` | SystemRoles | 角色管理 | Setting | 角色权限管理 |

### 错误页面

| 路由路径 | 组件名称 | 页面标题 | 描述 |
|---------|---------|---------|------|
| `/403` | Forbidden | 权限不足 | 访问权限不足提示 |
| `/404` | NotFound | 页面不存在 | 页面未找到提示 |

## 数据模型

### 用户相关

#### UserInfo - 用户信息
```typescript
interface UserInfo {
  id: string                    // 用户ID
  openid: string               // 微信OpenID
  displayName: string          // 显示名称
  avatar: string               // 头像URL
  phone: string                // 手机号
  age: number                  // 年龄
  province: string             // 省份
  city: string                 // 城市
  registeredAt: string         // 注册时间
  lastActiveAt: string         // 最后活跃时间
  status: 'active' | 'inactive' | 'banned'  // 状态
  totalAttempts: number        // 总测评次数
  completedAttempts: number    // 完成测评次数
  totalSpent: number           // 总消费金额
}
```

### 新闻内容相关

#### NewsInfo - 新闻信息
```typescript
interface NewsInfo {
  id: string                   // 新闻ID
  title: string                // 标题
  content: string              // 内容
  summary: string              // 摘要
  coverImage: string           // 封面图片
  author: string               // 作者
  authorId: string             // 作者ID
  status: 'draft' | 'published' | 'archived'  // 状态
  tags: string[]               // 标签
  viewCount: number            // 浏览次数
  publishTime?: string         // 发布时间
  createdAt: string            // 创建时间
  updatedAt: string            // 更新时间
}
```

### 问卷测评相关

#### PaperInfo - 问卷信息
```typescript
interface PaperInfo {
  id: string                   // 问卷ID
  title: string                // 标题
  description: string          // 描述
  category: string             // 分类
  difficulty: number           // 难度等级
  estimatedTime: number        // 预估时间(分钟)
  questionCount: number        // 题目数量
  price: number                // 价格(分)
  status: 'draft' | 'published' | 'archived'  // 状态
  version: number              // 版本号
  createdAt: string            // 创建时间
  updatedAt: string            // 更新时间
}
```

### 订单相关

#### OrderInfo - 订单信息
```typescript
interface OrderInfo {
  id: string                   // 订单ID
  userId: string               // 用户ID
  userName: string             // 用户名
  paperId: string              // 问卷ID
  paperTitle: string           // 问卷标题
  amount: number               // 金额(分)
  status: 'pending' | 'paid' | 'cancelled' | 'refunded'  // 状态
  paymentMethod: string        // 支付方式
  transactionId?: string       // 交易ID
  createdAt: string            // 创建时间
  paidAt?: string              // 支付时间
  refundedAt?: string          // 退款时间
}
```

### 管理员相关

#### AdminInfo - 管理员信息
```typescript
interface AdminInfo {
  id: string                   // 管理员ID
  username: string             // 用户名
  name: string                 // 姓名
  email: string                // 邮箱
  avatar: string               // 头像
  role: 'super_admin' | 'admin' | 'editor' | 'viewer'  // 角色
  permissions: string[]        // 权限列表
  createdAt: string            // 创建时间
  lastLoginAt: string          // 最后登录时间
}
```

#### Role - 角色信息
```typescript
interface Role {
  id: string                   // 角色ID
  name: string                 // 角色名称
  code: string                 // 角色代码
  description: string          // 描述
  permissions: Permission[]    // 权限列表
  isSystem: boolean            // 是否系统角色
  createdAt: string            // 创建时间
}
```

## 权限系统

### 角色定义

| 角色代码 | 角色名称 | 描述 | 权限范围 |
|---------|---------|------|---------|
| `super_admin` | 超级管理员 | 系统最高权限 | 所有功能权限 |
| `admin` | 管理员 | 业务管理权限 | 除系统管理外的所有权限 |
| `editor` | 编辑员 | 内容编辑权限 | 内容管理、问卷管理权限 |
| `viewer` | 查看员 | 只读权限 | 仅查看权限，无编辑权限 |

### 权限操作定义

#### 用户管理权限
- `user:view` - 查看用户
- `user:create` - 创建用户
- `user:update` - 更新用户
- `user:delete` - 删除用户
- `user:export` - 导出用户数据

#### 内容管理权限
- `content:view` - 查看内容
- `content:create` - 创建内容
- `content:update` - 更新内容
- `content:delete` - 删除内容
- `content:publish` - 发布内容

#### 问卷管理权限
- `paper:view` - 查看问卷
- `paper:create` - 创建问卷
- `paper:update` - 更新问卷
- `paper:delete` - 删除问卷
- `paper:publish` - 发布问卷

#### 订单管理权限
- `order:view` - 查看订单
- `order:update` - 更新订单
- `order:refund` - 订单退款
- `order:export` - 导出订单数据

#### 数据分析权限
- `analytics:view` - 查看分析数据
- `analytics:export` - 导出分析数据

#### 系统管理权限
- `system:config` - 系统配置
- `system:log` - 系统日志
- `system:backup` - 系统备份

#### 管理员管理权限
- `admin:view` - 查看管理员
- `admin:create` - 创建管理员
- `admin:update` - 更新管理员
- `admin:delete` - 删除管理员

#### 角色权限管理
- `role:view` - 查看角色
- `role:create` - 创建角色
- `role:update` - 更新角色
- `role:delete` - 删除角色

## 侧边栏菜单结构

### 菜单层级

```
仪表板 (Dashboard)

用户管理 (User Management)
├── 用户列表 (User List)
├── 分销商管理 (Distributor Management)
└── 测评记录 (Test Records)

测评管理 (Assessment Management)
├── 测评问卷 (Assessment Papers)
└── 维度管理 (Dimension Management)

数据管理 (Data Management)
└── 专业数据 (Major Data)

报告管理 (Report Management)
└── 报告模板 (Report Templates)

内容管理 (Content Management)
├── 新闻管理 (News Management)
└── 媒体管理 (Media Management)

数据分析 (Analytics)
├── 数据概览 (Data Overview)
├── 用户分析 (User Analysis)
├── 测评分析 (Test Analysis)
└── 收入分析 (Revenue Analysis)

财务管理 (Finance Management)
└── 订单管理 (Order Management)

系统管理 (System Management)
├── 系统设置 (System Settings)
├── 小程序同步 (WeChat Sync)
├── 管理员管理 (Admin Management)
└── 角色管理 (Role Management)
```

## 页面字段映射

### 用户列表页面字段

| 字段名 | 显示名称 | 类型 | 描述 |
|-------|---------|------|------|
| `displayName` | 用户名 | string | 用户显示名称 |
| `phone` | 手机号 | string | 用户手机号码 |
| `age` | 年龄 | number | 用户年龄 |
| `province` | 省份 | string | 用户所在省份 |
| `city` | 城市 | string | 用户所在城市 |
| `registeredAt` | 注册时间 | string | 用户注册时间 |
| `lastActiveAt` | 最后活跃 | string | 最后活跃时间 |
| `status` | 状态 | enum | 用户状态：活跃/非活跃/封禁 |
| `totalAttempts` | 总测评次数 | number | 用户总测评次数 |
| `completedAttempts` | 完成次数 | number | 完成的测评次数 |
| `totalSpent` | 总消费 | number | 用户总消费金额 |

### 新闻管理页面字段

| 字段名 | 显示名称 | 类型 | 描述 |
|-------|---------|------|------|
| `title` | 标题 | string | 新闻标题 |
| `summary` | 摘要 | string | 新闻摘要 |
| `author` | 作者 | string | 新闻作者 |
| `status` | 状态 | enum | 草稿/已发布/已归档 |
| `tags` | 标签 | array | 新闻标签 |
| `viewCount` | 浏览量 | number | 新闻浏览次数 |
| `publishTime` | 发布时间 | string | 新闻发布时间 |
| `createdAt` | 创建时间 | string | 新闻创建时间 |
| `updatedAt` | 更新时间 | string | 新闻更新时间 |

### 问卷管理页面字段

| 字段名 | 显示名称 | 类型 | 描述 |
|-------|---------|------|------|
| `title` | 问卷标题 | string | 问卷标题 |
| `description` | 描述 | string | 问卷描述 |
| `category` | 分类 | string | 问卷分类 |
| `difficulty` | 难度 | number | 难度等级(1-5) |
| `estimatedTime` | 预估时间 | number | 完成时间(分钟) |
| `questionCount` | 题目数量 | number | 问卷题目数量 |
| `price` | 价格 | number | 问卷价格(分) |
| `status` | 状态 | enum | 草稿/已发布/已归档 |
| `version` | 版本 | number | 问卷版本号 |

### 订单管理页面字段

| 字段名 | 显示名称 | 类型 | 描述 |
|-------|---------|------|------|
| `userName` | 用户名 | string | 下单用户名 |
| `paperTitle` | 问卷标题 | string | 购买的问卷标题 |
| `amount` | 金额 | number | 订单金额(分) |
| `status` | 状态 | enum | 待付款/已付款/已取消/已退款 |
| `paymentMethod` | 支付方式 | string | 支付方式 |
| `transactionId` | 交易号 | string | 第三方交易号 |
| `createdAt` | 创建时间 | string | 订单创建时间 |
| `paidAt` | 支付时间 | string | 订单支付时间 |

### 管理员管理页面字段

| 字段名 | 显示名称 | 类型 | 描述 |
|-------|---------|------|------|
| `username` | 用户名 | string | 管理员用户名 |
| `name` | 姓名 | string | 管理员真实姓名 |
| `email` | 邮箱 | string | 管理员邮箱 |
| `role` | 角色 | enum | 超级管理员/管理员/编辑员/查看员 |
| `createdAt` | 创建时间 | string | 账户创建时间 |
| `lastLoginAt` | 最后登录 | string | 最后登录时间 |

## 状态枚举值

### 用户状态
- `active` - 活跃
- `inactive` - 非活跃
- `banned` - 已封禁

### 内容状态
- `draft` - 草稿
- `published` - 已发布
- `archived` - 已归档

### 订单状态
- `pending` - 待付款
- `paid` - 已付款
- `cancelled` - 已取消
- `refunded` - 已退款

### 管理员角色
- `super_admin` - 超级管理员
- `admin` - 管理员
- `editor` - 编辑员
- `viewer` - 查看员

## API接口规范

### 请求格式
```typescript
// 通用分页参数
interface PaginationParams {
  page: number        // 页码，从1开始
  pageSize: number    // 每页数量
}

// 通用响应格式
interface ApiResponse<T = any> {
  success: boolean    // 请求是否成功
  data?: T           // 响应数据
  error?: string     // 错误信息
  message?: string   // 提示信息
}
```

### 分页响应格式
```typescript
interface PaginationResponse<T> {
  list: T[]          // 数据列表
  total: number      // 总数量
  page: number       // 当前页码
  pageSize: number   // 每页数量
}
```

## 组件规范

### 公共组件

#### Layout - 布局组件
- **路径**: `src/components/Layout/index.vue`
- **功能**: 提供系统整体布局框架
- **子组件**:
  - `SidebarMenu` - 侧边栏菜单
  - `HeaderActions` - 头部操作区
  - `Breadcrumb` - 面包屑导航
  - `NotificationDrawer` - 通知抽屉

#### SystemStatus - 系统状态组件
- **路径**: `src/components/SystemStatus/index.vue`
- **功能**: 显示系统运行状态和环境信息

#### WechatEnvironment - 微信环境组件
- **路径**: `src/components/WechatEnvironment/index.vue`
- **功能**: 显示微信小程序环境状态

#### FileUpload - 文件上传组件
- **路径**: `src/components/FileUpload/index.vue`
- **功能**: 通用文件上传功能

#### RichTextEditor - 富文本编辑器
- **路径**: `src/components/RichTextEditor/index.vue`
- **功能**: 富文本内容编辑

## 样式规范

### CSS变量定义
```css
:root {
  --aisn-primary: #ff6b35;           /* 主色调 */
  --aisn-primary-light: #ff8a5c;     /* 主色调浅色 */
  --aisn-primary-dark: #e55a2b;      /* 主色调深色 */
  --aisn-success: #67c23a;           /* 成功色 */
  --aisn-warning: #e6a23c;           /* 警告色 */
  --aisn-danger: #f56c6c;            /* 危险色 */
  --aisn-info: #909399;              /* 信息色 */
  --aisn-text-primary: #303133;      /* 主要文字 */
  --aisn-text-regular: #606266;      /* 常规文字 */
  --aisn-text-secondary: #909399;    /* 次要文字 */
  --aisn-text-placeholder: #c0c4cc;  /* 占位文字 */
  --aisn-border-base: #dcdfe6;       /* 基础边框 */
  --aisn-border-light: #e4e7ed;      /* 浅色边框 */
  --aisn-border-lighter: #ebeef5;    /* 更浅边框 */
  --aisn-background: #f5f7fa;        /* 背景色 */
}
```

## 部署配置

### 环境变量
```bash
# 开发环境
VITE_API_BASE_URL=http://localhost:8080/api
VITE_APP_TITLE=AISN管理后台
VITE_WECHAT_APP_ID=your_wechat_app_id

# 生产环境
VITE_API_BASE_URL=https://api.aisn.com/api
VITE_APP_TITLE=AISN管理后台
VITE_WECHAT_APP_ID=your_production_wechat_app_id
```

### 构建配置
- **开发服务器**: `npm run dev` (端口: 3000)
- **生产构建**: `npm run build`
- **预览构建**: `npm run preview`

## 与小程序集成

### 数据同步接口
- **用户数据同步**: `/api/wechat/sync/users`
- **测评结果同步**: `/api/wechat/sync/test-results`
- **订单数据同步**: `/api/wechat/sync/orders`

### 微信小程序配置
- **AppID**: 在系统设置中配置
- **AppSecret**: 在系统设置中配置
- **服务器域名**: 需要在微信公众平台配置

## 开发注意事项

### 代码规范
1. 使用TypeScript进行类型检查
2. 遵循Vue 3 Composition API规范
3. 使用ESLint和Prettier进行代码格式化
4. 组件命名使用PascalCase
5. 文件命名使用kebab-case

### 性能优化
1. 使用路由懒加载
2. 图片资源使用CDN
3. 合理使用缓存策略
4. 避免不必要的重复渲染

### 安全考虑
1. 所有API请求需要Token验证
2. 敏感操作需要权限检查
3. 输入数据需要验证和过滤
4. 防止XSS和CSRF攻击

## 更新日志

### v1.0.0 (2024-01-15)
- 完成基础框架搭建
- 实现用户管理功能
- 实现内容管理功能
- 实现测评管理功能
- 实现数据分析功能
- 实现系统管理功能

---

**文档版本**: v1.0.0  
**最后更新**: 2024-01-15  
**维护人员**: AISN开发团队