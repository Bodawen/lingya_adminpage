# 管理后台与小程序对接分析文档

**生成时间**: 2025-10-30  
**项目**: 领涯甄选 - 高考志愿填报指导系统

---

## 📋 目录

1. [小程序架构分析](#小程序架构分析)
2. [管理后台现状分析](#管理后台现状分析)
3. [数据库对比分析](#数据库对比分析)
4. [功能对接点识别](#功能对接点识别)
5. [需要实现的功能](#需要实现的功能)
6. [实施计划](#实施计划)

---

## 📱 小程序架构分析

### 核心功能模块

#### 1. 用户认证模块
- **云函数**: `auth`
- **功能**:
  - 微信登录 (`action: login`)
  - 获取用户信息 (`action: getUserInfo`)
  - 获取用户统计 (`action: getUserStats`)
- **数据表**: `users`

#### 2. 测评系统模块
- **云函数**: `paper`, `attempt`, `scoring`
- **功能**:
  - 问卷列表/详情管理
  - 答题记录管理
  - 维度得分计算
  - 综合报告生成
- **数据表**: `papers`, `questions`, `dimensions`, `attempts`, `answers`

#### 3. 云函数列表

| 云函数名 | 主要Action | 功能描述 |
|---------|-----------|---------|
| `auth` | login, getUserInfo, getUserStats | 用户认证和信息管理 |
| `admin-auth` | login, getUserInfo | 管理员认证 |
| `paper` | list, detail, create, update, delete | 问卷管理 |
| `attempt` | createAttempt, saveAnswer, submitAttempt, getDimensions, submitDimension | 答题和维度管理 |
| `scoring` | submit, getResult, listAttempts | 评分管理 |
| `report` | 生成报告相关 | 报告管理 |
| `experts` | 专家相关 | 专家咨询管理 |
| `news` | 新闻相关 | 新闻内容管理 |
| `payment` | 支付相关 | 支付和订单管理 |
| `content-admin` | 内容管理 | 轮播图、专家、新闻 |
| `permission-admin` | 权限管理 | 角色权限管理 |

### 数据库设计（小程序 - MongoDB）

#### 核心集合

```javascript
// 1. users - 用户信息
{
  _id: ObjectId,
  openid: String (唯一),
  unionid: String,
  displayName: String,
  avatar: String,
  phone: String,
  age: Number,
  province: String,
  city: String,
  channelId: String,
  createdAt: Date,
  updatedAt: Date,
  lastLoginAt: Date
}

// 2. papers - 问卷/测评配置
{
  _id: String, // 如 "big-five", "holland"
  title: String,
  description: String,
  type: String, // career, fun
  category: String,
  timeLimit: Number,
  questionCount: Number,
  isPaid: Boolean,
  price: Number,
  skuCode: String,
  status: String, // active, draft, archived
  createdAt: Date,
  updatedAt: Date
}

// 3. questions - 题目
{
  _id: ObjectId,
  paperId: String,
  questionId: String, // q1, q2, etc.
  questionText: String,
  questionType: String, // single, multiple, text, scale
  dimension: String,
  dimensionId: String,
  options: Array,
  sortOrder: Number,
  reverse: Boolean, // 反向计分
  isEnabled: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// 4. dimensions - 维度配置
{
  _id: String,
  subModuleId: String, // paper ID
  name: String,
  description: String,
  order: Number,
  scoringLogic: {
    type: String, // sum, average, weighted
    formula: String
  },
  isEnabled: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// 5. attempts - 答题记录
{
  _id: ObjectId,
  userId: String,
  paperId: String,
  status: String, // in_progress, completed, expired
  answers: Object,
  startTime: Date,
  submitTime: Date,
  timeSpent: Number,
  score: Number,
  dimensionScores: Array,
  completionRate: Number,
  createdAt: Date,
  updatedAt: Date
}

// 6. assessment_attempts - 测评尝试
{
  _id: ObjectId,
  _openid: String,
  assessmentId: String,
  answers: Object,
  scores: Object,
  status: String, // completed
  startTime: Date,
  submitTime: Date,
  duration: Number,
  createdAt: Date
}

// 7. assessment_reports - 测评报告
{
  _id: ObjectId,
  _openid: String,
  attemptId: String,
  assessmentId: String,
  assessmentName: String,
  scores: Object,
  reportData: Object,
  completedAt: Date,
  createdAt: Date
}

// 8. incomplete_attempts - 未完成尝试
{
  _id: ObjectId,
  userId: String,
  assessmentId: String,
  attemptNumber: Number,
  status: String, // incomplete
  reason: String, // timeout, abandoned
  answers: Object,
  completionRate: Number,
  timeUsed: Number,
  canRetry: Boolean,
  savedAt: String,
  createdAt: Date
}

// 9. comprehensive_reports - 综合报告
{
  _id: ObjectId,
  userId: String,
  subModuleId: String,
  subModuleName: String,
  attemptId: String,
  dimensionScores: Array,
  reportContent: String,
  generatedAt: Date,
  createdAt: Date
}

// 10. reports - 报告（通用）
{
  _id: ObjectId,
  userId: String,
  attemptId: String,
  assessmentId: String,
  type: String, // static, dynamic
  template: String,
  title: String,
  content: String,
  fileUrl: String,
  status: String, // generating, completed, failed
  generatedAt: Date,
  expiresAt: Date,
  downloadCount: Number,
  createdAt: Date
}

// 11. orders - 订单
{
  _id: ObjectId,
  userId: String,
  orderNo: String (唯一),
  skuCode: String,
  productName: String,
  amount: Number,
  status: String, // pending, paid, cancelled, refunded
  paymentMethod: String,
  transactionId: String,
  paidAt: Date,
  expiredAt: Date,
  createdAt: Date
}

// 12. userPermissions - 用户权限
{
  _id: ObjectId,
  userId: String,
  skuCode: String,
  permissionType: String, // paper_access, report_access
  grantedAt: Date,
  expiresAt: Date,
  isActive: Boolean,
  createdAt: Date
}

// 13. majors - 专业数据
{
  _id: ObjectId,
  name: String,
  category: String,
  description: String,
  employmentProspects: String,
  salaryRange: String,
  requiredSubjects: Array,
  careerPaths: Array,
  universities: Array,
  isActive: Boolean,
  createdAt: Date
}

// 14. experts - 专家信息
{
  _id: ObjectId,
  name: String,
  age: Number,
  title: String,
  avatar: String,
  introduction: String,
  expertise: Array,
  consultationFee: Number,
  status: String,
  createdAt: Date
}

// 15. systemConfigs - 系统配置
{
  _id: ObjectId,
  configKey: String (唯一),
  configValue: String,
  description: String,
  isActive: Boolean,
  type: String, // ai_config等
  createdAt: Date
}

// 16. operationLogs - 操作日志
{
  _id: ObjectId,
  userId: String,
  operationType: String,
  operationDesc: String,
  requestData: Object,
  responseData: Object,
  ipAddress: String,
  userAgent: String,
  createdAt: Date
}
```

---

## 🖥️ 管理后台现状分析

### 已实现的功能模块

#### 1. ✅ 基础架构
- **技术栈**: Vue 3 + TypeScript + Element Plus + Pinia
- **路由**: Vue Router 4
- **API封装**: 统一的request封装
- **状态管理**: Pinia stores

#### 2. ✅ 用户管理 (`/users`)
- 用户列表查看
- 用户详情查看
- 测评记录查看
- 分销商管理
- 用户数据导出

**对应API**:
- `getUsers`
- `getUserDetail`
- `getUserTestRecords`
- `exportUsers`
- `updateUser`
- `deleteUser`

#### 3. ✅ 内容管理
**新闻管理** (`/content/news`):
- `getNews`
- `createNews`
- `updateNews`
- `deleteNews`

**媒体管理** (`/content/media`):
- `getMediaList`
- `uploadFile`
- `deleteMedia`

**轮播图管理**:
- `getBanners`
- `createBanner`
- `updateBanner`
- `deleteBanner`

**专家管理**:
- `getExperts`
- `createExpert`
- `updateExpert`
- `deleteExpert`

#### 4. ✅ 测评管理
**问卷管理** (`/questions/papers`):
- `getPapers`
- `createPaper`
- `updatePaper`
- `deletePaper`

**维度管理** (`/questions/dimensions`):
- `getDimensions`
- `createDimension`
- `updateDimension`
- `deleteDimension`

#### 5. ✅ 报告管理 (`/reports`)
- 综合报告查看
- 报告模板管理

**对应API**:
- `getComprehensiveReports`
- `getComprehensiveReport`
- `deleteComprehensiveReport`

#### 6. ✅ 数据分析 (`/analytics`)
- 用户分析
- 测评分析
- 收入分析
- 实时数据展示

**对应API**:
- `getAnalytics`
- `getUserStats`

#### 7. ✅ 财务管理 (`/finance/orders`)
- 订单列表
- 订单详情
- 退款处理

**对应API**:
- `getOrders`
- `processRefund`

#### 8. ✅ 系统管理
**权限管理** (`/system/roles`, `/system/admins`):
- 角色管理
- 管理员管理
- 权限分配

**系统设置** (`/system/settings`):
- 系统配置
- AI配置
- 操作日志

**微信同步** (`/system/wechat-sync`):
- 数据同步任务
- 同步日志查看

#### 9. ✅ 专业数据管理 (`/data/majors`)
- 专业数据CRUD
- 批量导入
- 数据导出

---

## 🔄 数据库对比分析

### 小程序数据库（MongoDB）vs 管理后台API

| 功能领域 | 小程序集合 | 管理后台API | 对接状态 |
|---------|-----------|------------|---------|
| **用户管理** | users | getUsers, getUserDetail | ✅ 已对接 |
| **测评问卷** | papers, questions | getPapers, createPaper | ✅ 已对接 |
| **维度管理** | dimensions | getDimensions, createDimension | ✅ 已对接 |
| **答题记录** | attempts, answers | getUserTestRecords | ✅ 已对接 |
| **测评报告** | assessment_reports, comprehensive_reports | getComprehensiveReports | ✅ 已对接 |
| **订单管理** | orders | getOrders | ✅ 已对接 |
| **权限管理** | userPermissions | - | ⚠️ 需加强 |
| **专家管理** | experts | getExperts, createExpert | ✅ 已对接 |
| **新闻内容** | news | getNews, createNews | ✅ 已对接 |
| **专业数据** | majors | - (有独立页面) | ⚠️ 需完善 |
| **系统配置** | systemConfigs | getSystemConfig | ✅ 已对接 |
| **操作日志** | operationLogs | getOperationLogs | ✅ 已对接 |

---

## 🔗 功能对接点识别

### ✅ 已完成对接

#### 1. 用户管理完全对接
- ✅ 用户列表查询
- ✅ 用户详情查看
- ✅ 用户测评记录
- ✅ 用户数据导出
- ✅ 用户状态管理

#### 2. 测评系统基础对接
- ✅ 问卷CRUD
- ✅ 维度CRUD
- ✅ 报告查询

#### 3. 内容管理完全对接
- ✅ 新闻管理
- ✅ 媒体管理
- ✅ 轮播图管理
- ✅ 专家管理

#### 4. 订单管理基础对接
- ✅ 订单查询
- ✅ 订单详情
- ✅ 退款处理

#### 5. 系统管理完全对接
- ✅ 权限管理
- ✅ 系统配置
- ✅ 操作日志

### ⚠️ 需要增强的对接

#### 1. 激活码系统 🔥 **HIGH PRIORITY**

**现状**:
- ❌ 小程序：无相关云函数
- ❌ 管理后台：无激活码管理页面

**需要实现**:
1. **小程序云函数** (`activation-code.js`):
   ```javascript
   action: 'validateCode' - 验证激活码
   action: 'activateUser' - 激活用户权限
   action: 'getActivationStatus' - 查询激活状态
   ```

2. **管理后台页面** (`/system/activation-codes`):
   - 激活码批量生成
   - 绑定经销商
   - 使用记录查询
   - 时间区间统计
   - Excel导出

3. **数据库集合** (`activation_codes`):
   ```javascript
   {
     _id: ObjectId,
     code: String (唯一),
     distributorId: String,
     distributorName: String,
     status: String, // unused, used, expired
     usedBy: String,
     usedAt: Date,
     expiresAt: Date,
     modules: Array, // 授权的模块
     createdAt: Date,
     createdBy: String
   }
   ```

4. **管理后台API**:
   ```typescript
   // 需要添加
   generateActivationCodes(params: {
     count: number,
     distributorId: string,
     expiresAt: Date,
     modules: string[]
   })
   
   getActivationCodes(params: {
     page: number,
     pageSize: number,
     distributorId?: string,
     status?: string,
     startDate?: string,
     endDate?: string
   })
   
   exportActivationCodes(params: any)
   ```

#### 2. 经销商管理 🔥 **HIGH PRIORITY**

**现状**:
- ✅ 管理后台有 `DistributorManagement.vue` 组件
- ⚠️ 功能不完整

**需要增强**:
1. **数据库集合** (`distributors`):
   ```javascript
   {
     _id: ObjectId,
     name: String,
     contactPerson: String,
     contactPhone: String,
     contactEmail: String,
     region: String,
     level: String, // gold, silver, bronze
     commission: Number, // 佣金比例
     totalActivations: Number,
     totalRevenue: Number,
     status: String, // active, inactive
     createdAt: Date,
     createdBy: String
   }
   ```

2. **管理后台API**:
   ```typescript
   getDistributors(params: PaginationParams)
   createDistributor(data: any)
   updateDistributor(id: string, data: any)
   deleteDistributor(id: string)
   getDistributorStats(id: string, timeRange: any)
   ```

#### 3. 题目管理增强 📝 **MEDIUM PRIORITY**

**现状**:
- ✅ 基础问卷CRUD
- ⚠️ 题目详细管理不完整

**需要增强**:
1. **题目批量导入**
   - Excel导入
   - JSON导入
   - 数据验证

2. **题目编辑器优化**
   - 支持所有题型 (single, multiple, text, scale)
   - 反向计分配置
   - 维度关联
   - 预览功能

3. **题目排序和组织**
   - 拖拽排序
   - 批量移动
   - 维度分组

#### 4. 报告模板系统 📄 **MEDIUM PRIORITY**

**现状**:
- ✅ 基础报告查询
- ⚠️ 模板管理不完整

**需要增强**:
1. **报告模板编辑器**
   - 富文本编辑
   - 变量插入
   - 样式自定义
   - 预览功能

2. **智能体配置**
   - API配置
   - Prompt模板管理
   - 参数调优
   - 测试功能

3. **报告生成管理**
   - 批量生成
   - 状态追踪
   - 错误重试
   - 下载管理

#### 5. 数据统计增强 📊 **LOW PRIORITY**

**现状**:
- ✅ 基础数据展示
- ⚠️ 深度分析不足

**需要增强**:
1. **用户行为分析**
   - 测评完成漏斗
   - 用户留存分析
   - 用户画像
   - 行为轨迹

2. **经销商数据分析**
   - 激活趋势
   - 区域分布
   - 绩效排行
   - 收入分析

3. **测评数据分析**
   - 题目难度分析
   - 答题时长分析
   - 得分分布
   - 维度相关性

---

## 🚀 需要实现的功能

### P0 - 核心功能（必须实现）

#### 1. 激活码系统
**文件清单**:
```
xiaochengxu/cloudfunctions/activation-code/
├── index.js
└── package.json

adminpage/src/views/System/ActivationCodes/
├── index.vue
├── components/
│   ├── CodeGenerator.vue
│   ├── CodeList.vue
│   └── DistributorStats.vue
```

**实施步骤**:
1. 创建数据库集合 `activation_codes`
2. 实现小程序云函数 `activation-code`
3. 创建管理后台页面
4. 实现API对接
5. 测试激活流程

#### 2. 经销商管理增强
**文件清单**:
```
adminpage/src/views/Users/components/DistributorManagement.vue (增强)
adminpage/src/views/System/DistributorAnalytics/ (新增)
```

**实施步骤**:
1. 完善数据库集合 `distributors`
2. 实现完整CRUD API
3. 增强管理页面
4. 添加数据统计页面
5. 集成激活码系统

#### 3. 题目管理完整实现
**文件清单**:
```
adminpage/src/views/Questions/
├── Papers/
│   └── components/
│       ├── QuestionEditor.vue (增强)
│       ├── QuestionImport.vue (新增)
│       └── QuestionBatchEdit.vue (新增)
```

**实施步骤**:
1. 完善题目编辑器
2. 实现批量导入
3. 添加排序功能
4. 优化维度关联
5. 添加预览功能

### P1 - 重要功能（尽快实现）

#### 4. 报告模板系统
**文件清单**:
```
adminpage/src/views/Reports/Templates/ (增强)
adminpage/src/views/System/AIConfig/ (增强)
```

**实施步骤**:
1. 实现模板编辑器
2. 完善智能体配置
3. 添加测试功能
4. 优化生成流程

#### 5. 支付和订阅管理
**文件清单**:
```
xiaochengxu/cloudfunctions/payment/ (完善)
adminpage/src/views/Finance/Subscriptions/ (新增)
```

**实施步骤**:
1. 完善支付云函数
2. 实现订阅规则配置
3. 添加财务报表
4. 集成权限系统

### P2 - 优化功能（后续实现）

#### 6. 数据分析增强
#### 7. 用户行为追踪
#### 8. A/B测试系统
#### 9. 自动化报告
#### 10. 性能监控

---

## 📅 实施计划

### 第一阶段：核心对接（1-2周）

**Week 1: 激活码系统**
- Day 1-2: 数据库设计和云函数实现
- Day 3-4: 管理后台页面开发
- Day 5: 测试和联调

**Week 2: 经销商和题目管理**
- Day 1-2: 经销商管理增强
- Day 3-4: 题目管理完善
- Day 5: 测试和优化

### 第二阶段：功能增强（1-2周）

**Week 3: 报告系统**
- Day 1-3: 报告模板编辑器
- Day 4-5: 智能体配置优化

**Week 4: 支付和数据分析**
- Day 1-2: 支付系统完善
- Day 3-5: 数据分析增强

### 第三阶段：优化和测试（1周）

**Week 5: 全面测试**
- Day 1-3: 功能测试
- Day 4-5: 性能优化
- 文档完善

---

## 📝 附录

### A. 云函数与管理后台API映射表

| 功能 | 小程序云函数 | 管理后台API |
|-----|------------|------------|
| 用户管理 | auth | getUsers, getUserDetail |
| 问卷管理 | paper | getPapers, createPaper |
| 答题管理 | attempt | getUserTestRecords |
| 报告管理 | report | getComprehensiveReports |
| 订单管理 | payment | getOrders |
| 专家管理 | experts | getExperts |
| 新闻管理 | news | getNews |
| 内容管理 | content-admin | getBanners, createBanner |
| 权限管理 | permission-admin | getRoles, getPermissions |

### B. 需要新增的云函数

1. **activation-code** - 激活码管理
2. **distributor** - 经销商管理
3. **question-import** - 题目批量导入
4. **report-template** - 报告模板管理
5. **subscription** - 订阅管理

### C. 需要新增的管理后台页面

1. `/system/activation-codes` - 激活码管理
2. `/system/distributors` - 经销商管理
3. `/finance/subscriptions` - 订阅管理
4. `/questions/import` - 题目批量导入
5. `/reports/ai-config` - AI配置（增强）

---

**文档维护者**: AI Assistant  
**最后更新**: 2025-10-30  
**版本**: v1.0.0









