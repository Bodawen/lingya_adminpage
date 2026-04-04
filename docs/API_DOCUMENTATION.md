# AISN 管理员模块 API 接口文档

## 接口概述

本文档描述了AISN管理员模块的所有API接口规范，包括请求格式、响应格式、参数说明和错误码定义。

## 基础信息

- **Base URL**: `https://api.aisn.com/api` (生产环境)
- **Base URL**: `http://localhost:8080/api` (开发环境)
- **Content-Type**: `application/json`
- **认证方式**: Bearer Token

## 通用响应格式

### 成功响应
```json
{
  "success": true,
  "data": {}, // 具体数据
  "message": "操作成功"
}
```

### 错误响应
```json
{
  "success": false,
  "error": "错误信息",
  "code": "ERROR_CODE",
  "details": {} // 详细错误信息(可选)
}
```

### 分页响应
```json
{
  "success": true,
  "data": {
    "list": [], // 数据列表
    "total": 100, // 总数量
    "page": 1, // 当前页码
    "pageSize": 20 // 每页数量
  }
}
```

## 认证接口

### 1. 管理员登录
**POST** `/auth/login`

#### 请求参数
```json
{
  "loginType": "password", // 登录类型: password | wechat
  "username": "admin", // 用户名(密码登录时必填)
  "password": "123456", // 密码(密码登录时必填)
  "wechatCode": "wx_code" // 微信授权码(微信登录时必填)
}
```

#### 响应数据
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "adminInfo": {
      "id": "admin_001",
      "username": "admin",
      "name": "管理员",
      "email": "admin@aisn.com",
      "avatar": "https://cdn.aisn.com/avatar/admin.jpg",
      "role": "super_admin",
      "permissions": ["user:view", "user:create", "..."],
      "createdAt": "2024-01-01T00:00:00Z",
      "lastLoginAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### 2. Token验证
**GET** `/auth/verify`

#### 请求头
```
Authorization: Bearer {token}
```

#### 响应数据
```json
{
  "success": true,
  "data": {
    "adminInfo": {
      // 管理员信息同登录接口
    }
  }
}
```

### 3. 退出登录
**POST** `/auth/logout`

#### 请求头
```
Authorization: Bearer {token}
```

#### 响应数据
```json
{
  "success": true,
  "message": "退出成功"
}
```

## 用户管理接口

### 1. 获取用户列表
**GET** `/users`

#### 查询参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| page | number | 是 | 页码，从1开始 |
| pageSize | number | 是 | 每页数量，最大100 |
| keyword | string | 否 | 搜索关键词 |
| status | string | 否 | 用户状态: active/inactive/banned |
| startDate | string | 否 | 开始日期 YYYY-MM-DD |
| endDate | string | 否 | 结束日期 YYYY-MM-DD |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "id": "user_001",
        "openid": "wx_openid_123",
        "displayName": "张三",
        "avatar": "https://cdn.aisn.com/avatar/user001.jpg",
        "phone": "13800138000",
        "age": 25,
        "province": "广东省",
        "city": "深圳市",
        "registeredAt": "2024-01-01T00:00:00Z",
        "lastActiveAt": "2024-01-15T10:30:00Z",
        "status": "active",
        "totalAttempts": 5,
        "completedAttempts": 3,
        "totalSpent": 29900
      }
    ],
    "total": 1000,
    "page": 1,
    "pageSize": 20
  }
}
```

### 2. 获取用户详情
**GET** `/users/{userId}`

#### 路径参数
| 参数名 | 类型 | 描述 |
|-------|------|------|
| userId | string | 用户ID |

#### 响应数据
```json
{
  "success": true,
  "data": {
    // 用户详细信息，包含测评记录、订单记录等
    "userInfo": {
      // 同用户列表中的用户信息
    },
    "testRecords": [
      {
        "id": "test_001",
        "paperId": "paper_001",
        "paperTitle": "职业性格测试",
        "status": "completed",
        "score": 85,
        "completedAt": "2024-01-10T14:30:00Z"
      }
    ],
    "orderRecords": [
      {
        "id": "order_001",
        "paperId": "paper_001",
        "paperTitle": "职业性格测试",
        "amount": 9900,
        "status": "paid",
        "createdAt": "2024-01-10T14:00:00Z"
      }
    ]
  }
}
```

### 3. 更新用户状态
**PUT** `/users/{userId}/status`

#### 路径参数
| 参数名 | 类型 | 描述 |
|-------|------|------|
| userId | string | 用户ID |

#### 请求参数
```json
{
  "status": "banned", // active | inactive | banned
  "reason": "违规操作" // 状态变更原因
}
```

#### 响应数据
```json
{
  "success": true,
  "message": "用户状态更新成功"
}
```

## 内容管理接口

### 1. 获取新闻列表
**GET** `/content/news`

#### 查询参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| page | number | 是 | 页码 |
| pageSize | number | 是 | 每页数量 |
| keyword | string | 否 | 搜索关键词 |
| status | string | 否 | 状态: draft/published/archived |
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "id": "news_001",
        "title": "AI在职业规划中的应用",
        "content": "文章内容...",
        "summary": "文章摘要",
        "coverImage": "https://cdn.aisn.com/news/cover001.jpg",
        "author": "编辑部",
        "authorId": "admin_001",
        "status": "published",
        "tags": ["AI", "职业规划"],
        "viewCount": 1250,
        "publishTime": "2024-01-15T09:00:00Z",
        "createdAt": "2024-01-14T16:30:00Z",
        "updatedAt": "2024-01-15T08:45:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 20
  }
}
```

### 2. 创建新闻
**POST** `/content/news`

#### 请求参数
```json
{
  "title": "新闻标题",
  "content": "新闻内容",
  "summary": "新闻摘要",
  "coverImage": "https://cdn.aisn.com/news/cover.jpg",
  "tags": ["标签1", "标签2"],
  "publishTime": "2024-01-16T09:00:00Z" // 可选，定时发布
}
```

#### 响应数据
```json
{
  "success": true,
  "data": {
    "id": "news_002",
    // 其他新闻信息
  },
  "message": "新闻创建成功"
}
```

### 3. 更新新闻
**PUT** `/content/news/{newsId}`

#### 路径参数
| 参数名 | 类型 | 描述 |
|-------|------|------|
| newsId | string | 新闻ID |

#### 请求参数
```json
{
  "title": "更新后的标题",
  "content": "更新后的内容",
  "status": "published" // 可选，更新状态
}
```

### 4. 删除新闻
**DELETE** `/content/news/{newsId}`

#### 响应数据
```json
{
  "success": true,
  "message": "新闻删除成功"
}
```

## 测评管理接口

### 1. 获取问卷列表
**GET** `/questions/papers`

#### 查询参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| page | number | 是 | 页码 |
| pageSize | number | 是 | 每页数量 |
| keyword | string | 否 | 搜索关键词 |
| category | string | 否 | 问卷分类 |
| status | string | 否 | 状态: draft/published/archived |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "id": "paper_001",
        "title": "职业性格测试",
        "description": "通过测试了解您的职业性格特点",
        "category": "性格测试",
        "difficulty": 3,
        "estimatedTime": 15,
        "questionCount": 30,
        "price": 9900,
        "status": "published",
        "version": 2,
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-10T10:00:00Z"
      }
    ],
    "total": 25,
    "page": 1,
    "pageSize": 20
  }
}
```

### 2. 获取问卷详情
**GET** `/questions/papers/{paperId}`

#### 响应数据
```json
{
  "success": true,
  "data": {
    "paperInfo": {
      // 问卷基本信息
    },
    "questions": [
      {
        "id": "question_001",
        "type": "single_choice",
        "title": "您更喜欢哪种工作环境？",
        "options": [
          {
            "id": "option_001",
            "text": "安静的办公室",
            "score": 5
          },
          {
            "id": "option_002",
            "text": "开放的协作空间",
            "score": 3
          }
        ],
        "required": true,
        "order": 1
      }
    ],
    "dimensions": [
      {
        "id": "dimension_001",
        "name": "外向性",
        "description": "衡量个体的社交倾向",
        "weight": 0.2
      }
    ]
  }
}
```

### 3. 创建问卷
**POST** `/questions/papers`

#### 请求参数
```json
{
  "title": "新问卷标题",
  "description": "问卷描述",
  "category": "性格测试",
  "difficulty": 3,
  "estimatedTime": 20,
  "price": 12900,
  "questions": [
    {
      "type": "single_choice",
      "title": "问题标题",
      "options": [
        {
          "text": "选项A",
          "score": 5
        }
      ],
      "required": true,
      "order": 1
    }
  ]
}
```

## 订单管理接口

### 1. 获取订单列表
**GET** `/finance/orders`

#### 查询参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| page | number | 是 | 页码 |
| pageSize | number | 是 | 每页数量 |
| keyword | string | 否 | 搜索关键词(用户名/订单号) |
| status | string | 否 | 订单状态 |
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "id": "order_001",
        "userId": "user_001",
        "userName": "张三",
        "paperId": "paper_001",
        "paperTitle": "职业性格测试",
        "amount": 9900,
        "status": "paid",
        "paymentMethod": "wechat_pay",
        "transactionId": "wx_trans_123456",
        "createdAt": "2024-01-15T10:00:00Z",
        "paidAt": "2024-01-15T10:05:00Z"
      }
    ],
    "total": 500,
    "page": 1,
    "pageSize": 20
  }
}
```

### 2. 订单退款
**POST** `/finance/orders/{orderId}/refund`

#### 路径参数
| 参数名 | 类型 | 描述 |
|-------|------|------|
| orderId | string | 订单ID |

#### 请求参数
```json
{
  "reason": "用户申请退款",
  "amount": 9900 // 退款金额，可选，默认全额退款
}
```

#### 响应数据
```json
{
  "success": true,
  "data": {
    "refundId": "refund_001",
    "status": "processing"
  },
  "message": "退款申请已提交"
}
```

## 数据分析接口

### 1. 获取仪表板数据
**GET** `/analytics/dashboard`

#### 查询参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| startDate | string | 是 | 开始日期 |
| endDate | string | 是 | 结束日期 |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "keyMetrics": {
      "totalUsers": 10000,
      "activeUsers": 3500,
      "totalRevenue": 2500000,
      "totalOrders": 5000,
      "conversionRate": 0.35
    },
    "trends": {
      "userGrowth": {
        "labels": ["2024-01-01", "2024-01-02", "..."],
        "datasets": [
          {
            "label": "新增用户",
            "data": [50, 65, 45, "..."],
            "backgroundColor": "#ff6b35"
          }
        ]
      },
      "revenueGrowth": {
        "labels": ["2024-01-01", "2024-01-02", "..."],
        "datasets": [
          {
            "label": "收入",
            "data": [15000, 18000, 12000, "..."],
            "backgroundColor": "#67c23a"
          }
        ]
      }
    },
    "realtimeStats": {
      "onlineUsers": 125,
      "todayRegistrations": 45,
      "todayOrders": 23,
      "todayRevenue": 22770
    }
  }
}
```

### 2. 获取用户分析数据
**GET** `/analytics/users`

#### 查询参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| startDate | string | 是 | 开始日期 |
| endDate | string | 是 | 结束日期 |
| dimensions | string[] | 否 | 分析维度: age/province/city |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "userDistribution": {
      "byAge": [
        {"range": "18-25", "count": 3500, "percentage": 35},
        {"range": "26-35", "count": 4000, "percentage": 40}
      ],
      "byProvince": [
        {"province": "广东省", "count": 2500, "percentage": 25},
        {"province": "北京市", "count": 1500, "percentage": 15}
      ]
    },
    "userBehavior": {
      "avgSessionDuration": 1800,
      "avgTestsPerUser": 2.3,
      "retentionRate": 0.65
    }
  }
}
```

## 系统管理接口

### 1. 获取管理员列表
**GET** `/system/admins`

#### 查询参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| page | number | 是 | 页码 |
| pageSize | number | 是 | 每页数量 |
| keyword | string | 否 | 搜索关键词 |
| role | string | 否 | 角色筛选 |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "id": "admin_001",
        "username": "admin",
        "name": "超级管理员",
        "email": "admin@aisn.com",
        "avatar": "https://cdn.aisn.com/avatar/admin.jpg",
        "role": "super_admin",
        "createdAt": "2024-01-01T00:00:00Z",
        "lastLoginAt": "2024-01-15T10:30:00Z"
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 20
  }
}
```

### 2. 创建管理员
**POST** `/system/admins`

#### 请求参数
```json
{
  "username": "newadmin",
  "name": "新管理员",
  "email": "newadmin@aisn.com",
  "password": "123456",
  "role": "admin",
  "permissions": ["user:view", "content:create"]
}
```

### 3. 获取角色列表
**GET** `/system/roles`

#### 响应数据
```json
{
  "success": true,
  "data": [
    {
      "id": "role_001",
      "name": "超级管理员",
      "code": "super_admin",
      "description": "系统最高权限",
      "permissions": [
        {
          "id": "perm_001",
          "name": "查看用户",
          "code": "user:view",
          "description": "查看用户列表和详情",
          "resource": "user",
          "actions": ["view"]
        }
      ],
      "isSystem": true,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 4. 获取系统设置
**GET** `/system/settings`

#### 响应数据
```json
{
  "success": true,
  "data": {
    "siteName": "AISN职业规划助手",
    "siteDescription": "AI驱动的职业规划平台",
    "contactEmail": "contact@aisn.com",
    "maintenanceMode": false,
    "allowRegistration": true,
    "defaultUserRole": "user",
    "maxUploadSize": 10485760,
    "allowedFileTypes": ["jpg", "png", "pdf"],
    "emailSettings": {
      "smtpHost": "smtp.aisn.com",
      "smtpPort": 587,
      "smtpUser": "noreply@aisn.com",
      "fromEmail": "noreply@aisn.com"
    },
    "paymentSettings": {
      "wechatPayEnabled": true,
      "alipayEnabled": false,
      "testMode": false
    },
    "aiSettings": {
      "enabled": true,
      "apiUrl": "https://ai.aisn.com/api",
      "maxRequestsPerDay": 1000
    }
  }
}
```

### 5. 更新系统设置
**PUT** `/system/settings`

#### 请求参数
```json
{
  "siteName": "更新后的站点名称",
  "maintenanceMode": true,
  // 其他需要更新的设置
}
```

## 微信小程序同步接口

### 1. 同步用户数据
**POST** `/wechat/sync/users`

#### 请求参数
```json
{
  "syncType": "full", // full | incremental
  "lastSyncTime": "2024-01-15T00:00:00Z" // 增量同步时必填
}
```

#### 响应数据
```json
{
  "success": true,
  "data": {
    "syncId": "sync_001",
    "status": "processing",
    "totalCount": 1000,
    "processedCount": 0
  },
  "message": "同步任务已启动"
}
```

### 2. 获取同步状态
**GET** `/wechat/sync/status/{syncId}`

#### 响应数据
```json
{
  "success": true,
  "data": {
    "syncId": "sync_001",
    "status": "completed", // processing | completed | failed
    "totalCount": 1000,
    "processedCount": 1000,
    "failedCount": 0,
    "startTime": "2024-01-15T10:00:00Z",
    "endTime": "2024-01-15T10:05:00Z",
    "errors": []
  }
}
```

## 文件上传接口

### 1. 上传文件
**POST** `/upload`

#### 请求格式
```
Content-Type: multipart/form-data
```

#### 请求参数
| 参数名 | 类型 | 必填 | 描述 |
|-------|------|------|------|
| file | File | 是 | 上传的文件 |
| type | string | 否 | 文件类型: avatar/news/media |

#### 响应数据
```json
{
  "success": true,
  "data": {
    "url": "https://cdn.aisn.com/uploads/2024/01/15/file.jpg",
    "fileId": "file_001",
    "fileName": "file.jpg",
    "fileSize": 1024000,
    "mimeType": "image/jpeg"
  }
}
```

## 错误码定义

| 错误码 | HTTP状态码 | 描述 |
|-------|-----------|------|
| AUTH_TOKEN_INVALID | 401 | Token无效或已过期 |
| AUTH_PERMISSION_DENIED | 403 | 权限不足 |
| RESOURCE_NOT_FOUND | 404 | 资源不存在 |
| VALIDATION_ERROR | 400 | 参数验证失败 |
| DUPLICATE_RESOURCE | 409 | 资源已存在 |
| RATE_LIMIT_EXCEEDED | 429 | 请求频率超限 |
| INTERNAL_SERVER_ERROR | 500 | 服务器内部错误 |
| SERVICE_UNAVAILABLE | 503 | 服务不可用 |

## 请求限制

### 频率限制
- 普通接口: 100次/分钟
- 上传接口: 10次/分钟
- 批量操作: 5次/分钟

### 文件上传限制
- 单文件大小: 最大10MB
- 支持格式: jpg, png, gif, pdf, doc, docx, xls, xlsx
- 并发上传: 最多3个文件

## 版本控制

API版本通过URL路径进行控制：
- v1: `/api/v1/...` (当前版本)
- v2: `/api/v2/...` (未来版本)

## 测试环境

### 测试账号
- 用户名: `test_admin`
- 密码: `test123456`
- 权限: 所有权限

### Mock数据
测试环境提供完整的Mock数据，包括：
- 1000个模拟用户
- 50篇模拟新闻
- 10套模拟问卷
- 500个模拟订单

---

**文档版本**: v1.0.0  
**最后更新**: 2024-01-15  
**维护人员**: AISN开发团队