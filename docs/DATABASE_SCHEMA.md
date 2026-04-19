# AISN 管理员模块数据库设计文档

## 数据库概述

AISN管理员模块使用MySQL数据库存储所有业务数据，包括用户信息、内容数据、测评数据、订单数据等。

## 数据库配置

- **数据库引擎**: MySQL 8.0+
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci
- **时区**: UTC

## 数据表结构

### 1. 管理员相关表

#### admins - 管理员表
```sql
CREATE TABLE `admins` (
  `id` varchar(32) NOT NULL COMMENT '管理员ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `name` varchar(100) NOT NULL COMMENT '姓名',
  `email` varchar(100) NOT NULL COMMENT '邮箱',
  `password_hash` varchar(255) NOT NULL COMMENT '密码哈希',
  `avatar` varchar(500) DEFAULT NULL COMMENT '头像URL',
  `role_id` varchar(32) NOT NULL COMMENT '角色ID',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '状态',
  `wechat_openid` varchar(100) DEFAULT NULL COMMENT '微信OpenID',
  `last_login_at` timestamp NULL DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` varchar(45) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`),
  KEY `idx_role_id` (`role_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';
```

#### roles - 角色表
```sql
CREATE TABLE `roles` (
  `id` varchar(32) NOT NULL COMMENT '角色ID',
  `name` varchar(50) NOT NULL COMMENT '角色名称',
  `code` varchar(50) NOT NULL COMMENT '角色代码',
  `description` text COMMENT '角色描述',
  `is_system` tinyint(1) DEFAULT '0' COMMENT '是否系统角色',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_is_system` (`is_system`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';
```

#### permissions - 权限表
```sql
CREATE TABLE `permissions` (
  `id` varchar(32) NOT NULL COMMENT '权限ID',
  `name` varchar(100) NOT NULL COMMENT '权限名称',
  `code` varchar(100) NOT NULL COMMENT '权限代码',
  `description` text COMMENT '权限描述',
  `resource` varchar(50) NOT NULL COMMENT '资源类型',
  `actions` json NOT NULL COMMENT '操作列表',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_resource` (`resource`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';
```

#### role_permissions - 角色权限关联表
```sql
CREATE TABLE `role_permissions` (
  `id` varchar(32) NOT NULL COMMENT 'ID',
  `role_id` varchar(32) NOT NULL COMMENT '角色ID',
  `permission_id` varchar(32) NOT NULL COMMENT '权限ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_role_permission` (`role_id`,`permission_id`),
  KEY `idx_role_id` (`role_id`),
  KEY `idx_permission_id` (`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';
```

### 2. 用户相关表

#### users - 用户表
```sql
CREATE TABLE `users` (
  `id` varchar(32) NOT NULL COMMENT '用户ID',
  `openid` varchar(100) NOT NULL COMMENT '微信OpenID',
  `unionid` varchar(100) DEFAULT NULL COMMENT '微信UnionID',
  `display_name` varchar(100) NOT NULL COMMENT '显示名称',
  `avatar` varchar(500) DEFAULT NULL COMMENT '头像URL',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `age` int DEFAULT NULL COMMENT '年龄',
  `gender` enum('male','female','unknown') DEFAULT 'unknown' COMMENT '性别',
  `province` varchar(50) DEFAULT NULL COMMENT '省份',
  `city` varchar(50) DEFAULT NULL COMMENT '城市',
  `status` enum('active','inactive','banned') DEFAULT 'active' COMMENT '状态',
  `total_attempts` int DEFAULT '0' COMMENT '总测评次数',
  `completed_attempts` int DEFAULT '0' COMMENT '完成测评次数',
  `total_spent` int DEFAULT '0' COMMENT '总消费金额(分)',
  `registered_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `last_active_at` timestamp NULL DEFAULT NULL COMMENT '最后活跃时间',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_openid` (`openid`),
  KEY `idx_status` (`status`),
  KEY `idx_province_city` (`province`,`city`),
  KEY `idx_registered_at` (`registered_at`),
  KEY `idx_last_active_at` (`last_active_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
```

#### user_profiles - 用户档案表
```sql
CREATE TABLE `user_profiles` (
  `id` varchar(32) NOT NULL COMMENT 'ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `education` varchar(50) DEFAULT NULL COMMENT '学历',
  `major` varchar(100) DEFAULT NULL COMMENT '专业',
  `work_experience` int DEFAULT NULL COMMENT '工作经验(年)',
  `current_position` varchar(100) DEFAULT NULL COMMENT '当前职位',
  `industry` varchar(100) DEFAULT NULL COMMENT '所在行业',
  `career_goals` text COMMENT '职业目标',
  `interests` json DEFAULT NULL COMMENT '兴趣爱好',
  `skills` json DEFAULT NULL COMMENT '技能列表',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_id` (`user_id`),
  KEY `idx_education` (`education`),
  KEY `idx_industry` (`industry`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户档案表';
```

### 3. 内容管理表

#### news - 新闻表
```sql
CREATE TABLE `news` (
  `id` varchar(32) NOT NULL COMMENT '新闻ID',
  `title` varchar(200) NOT NULL COMMENT '标题',
  `content` longtext NOT NULL COMMENT '内容',
  `summary` text COMMENT '摘要',
  `cover_image` varchar(500) DEFAULT NULL COMMENT '封面图片',
  `author_id` varchar(32) NOT NULL COMMENT '作者ID',
  `author_name` varchar(100) NOT NULL COMMENT '作者姓名',
  `status` enum('draft','published','archived') DEFAULT 'draft' COMMENT '状态',
  `tags` json DEFAULT NULL COMMENT '标签',
  `view_count` int DEFAULT '0' COMMENT '浏览次数',
  `like_count` int DEFAULT '0' COMMENT '点赞次数',
  `publish_time` timestamp NULL DEFAULT NULL COMMENT '发布时间',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_author_id` (`author_id`),
  KEY `idx_status` (`status`),
  KEY `idx_publish_time` (`publish_time`),
  KEY `idx_created_at` (`created_at`),
  FULLTEXT KEY `ft_title_content` (`title`,`content`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='新闻表';
```

#### media_files - 媒体文件表
```sql
CREATE TABLE `media_files` (
  `id` varchar(32) NOT NULL COMMENT '文件ID',
  `filename` varchar(255) NOT NULL COMMENT '文件名',
  `original_name` varchar(255) NOT NULL COMMENT '原始文件名',
  `file_path` varchar(500) NOT NULL COMMENT '文件路径',
  `file_url` varchar(500) NOT NULL COMMENT '文件URL',
  `file_size` bigint NOT NULL COMMENT '文件大小(字节)',
  `mime_type` varchar(100) NOT NULL COMMENT 'MIME类型',
  `file_type` enum('image','video','audio','document','other') NOT NULL COMMENT '文件类型',
  `uploader_id` varchar(32) NOT NULL COMMENT '上传者ID',
  `uploader_name` varchar(100) NOT NULL COMMENT '上传者姓名',
  `usage_count` int DEFAULT '0' COMMENT '使用次数',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_uploader_id` (`uploader_id`),
  KEY `idx_file_type` (`file_type`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='媒体文件表';
```

### 4. 测评管理表

#### papers - 问卷表
```sql
CREATE TABLE `papers` (
  `id` varchar(32) NOT NULL COMMENT '问卷ID',
  `title` varchar(200) NOT NULL COMMENT '标题',
  `description` text COMMENT '描述',
  `category` varchar(50) NOT NULL COMMENT '分类',
  `difficulty` int DEFAULT '1' COMMENT '难度等级(1-5)',
  `estimated_time` int DEFAULT '0' COMMENT '预估时间(分钟)',
  `question_count` int DEFAULT '0' COMMENT '题目数量',
  `price` int DEFAULT '0' COMMENT '价格(分)',
  `status` enum('draft','published','archived') DEFAULT 'draft' COMMENT '状态',
  `version` int DEFAULT '1' COMMENT '版本号',
  `config` json DEFAULT NULL COMMENT '配置信息',
  `created_by` varchar(32) NOT NULL COMMENT '创建者ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='问卷表';
```

#### questions - 题目表
```sql
CREATE TABLE `questions` (
  `id` varchar(32) NOT NULL COMMENT '题目ID',
  `paper_id` varchar(32) NOT NULL COMMENT '问卷ID',
  `type` enum('single_choice','multiple_choice','text','rating','ranking') NOT NULL COMMENT '题目类型',
  `title` text NOT NULL COMMENT '题目标题',
  `description` text COMMENT '题目描述',
  `options` json DEFAULT NULL COMMENT '选项列表',
  `required` tinyint(1) DEFAULT '1' COMMENT '是否必答',
  `order_num` int NOT NULL COMMENT '排序号',
  `dimension_mapping` json DEFAULT NULL COMMENT '维度映射',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_paper_id` (`paper_id`),
  KEY `idx_type` (`type`),
  KEY `idx_order_num` (`order_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='题目表';
```

#### dimensions - 维度表
```sql
CREATE TABLE `dimensions` (
  `id` varchar(32) NOT NULL COMMENT '维度ID',
  `name` varchar(100) NOT NULL COMMENT '维度名称',
  `code` varchar(50) NOT NULL COMMENT '维度代码',
  `description` text COMMENT '维度描述',
  `category` varchar(50) DEFAULT NULL COMMENT '维度分类',
  `weight` decimal(3,2) DEFAULT '1.00' COMMENT '权重',
  `min_score` int DEFAULT '0' COMMENT '最小分值',
  `max_score` int DEFAULT '100' COMMENT '最大分值',
  `interpretation` json DEFAULT NULL COMMENT '分值解释',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='维度表';
```

#### test_records - 测评记录表
```sql
CREATE TABLE `test_records` (
  `id` varchar(32) NOT NULL COMMENT '记录ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `paper_id` varchar(32) NOT NULL COMMENT '问卷ID',
  `paper_title` varchar(200) NOT NULL COMMENT '问卷标题',
  `status` enum('started','completed','abandoned') DEFAULT 'started' COMMENT '状态',
  `answers` json DEFAULT NULL COMMENT '答案数据',
  `scores` json DEFAULT NULL COMMENT '得分数据',
  `result` json DEFAULT NULL COMMENT '测评结果',
  `total_score` int DEFAULT NULL COMMENT '总分',
  `completion_rate` decimal(5,2) DEFAULT NULL COMMENT '完成率',
  `time_spent` int DEFAULT NULL COMMENT '用时(秒)',
  `started_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
  `completed_at` timestamp NULL DEFAULT NULL COMMENT '完成时间',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_paper_id` (`paper_id`),
  KEY `idx_status` (`status`),
  KEY `idx_started_at` (`started_at`),
  KEY `idx_completed_at` (`completed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='测评记录表';
```

### 5. 订单管理表

#### orders - 订单表
```sql
CREATE TABLE `orders` (
  `id` varchar(32) NOT NULL COMMENT '订单ID',
  `order_no` varchar(50) NOT NULL COMMENT '订单号',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `user_name` varchar(100) NOT NULL COMMENT '用户名',
  `paper_id` varchar(32) NOT NULL COMMENT '问卷ID',
  `paper_title` varchar(200) NOT NULL COMMENT '问卷标题',
  `amount` int NOT NULL COMMENT '金额(分)',
  `discount_amount` int DEFAULT '0' COMMENT '优惠金额(分)',
  `actual_amount` int NOT NULL COMMENT '实付金额(分)',
  `status` enum('pending','paid','cancelled','refunded') DEFAULT 'pending' COMMENT '状态',
  `payment_method` varchar(50) DEFAULT NULL COMMENT '支付方式',
  `transaction_id` varchar(100) DEFAULT NULL COMMENT '第三方交易ID',
  `refund_reason` text COMMENT '退款原因',
  `refund_amount` int DEFAULT '0' COMMENT '退款金额(分)',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `paid_at` timestamp NULL DEFAULT NULL COMMENT '支付时间',
  `cancelled_at` timestamp NULL DEFAULT NULL COMMENT '取消时间',
  `refunded_at` timestamp NULL DEFAULT NULL COMMENT '退款时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_paper_id` (`paper_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_paid_at` (`paid_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';
```

#### payment_logs - 支付日志表
```sql
CREATE TABLE `payment_logs` (
  `id` varchar(32) NOT NULL COMMENT '日志ID',
  `order_id` varchar(32) NOT NULL COMMENT '订单ID',
  `order_no` varchar(50) NOT NULL COMMENT '订单号',
  `payment_method` varchar(50) NOT NULL COMMENT '支付方式',
  `transaction_id` varchar(100) DEFAULT NULL COMMENT '第三方交易ID',
  `amount` int NOT NULL COMMENT '金额(分)',
  `status` enum('pending','success','failed','cancelled') DEFAULT 'pending' COMMENT '状态',
  `request_data` json DEFAULT NULL COMMENT '请求数据',
  `response_data` json DEFAULT NULL COMMENT '响应数据',
  `error_message` text COMMENT '错误信息',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_order_no` (`order_no`),
  KEY `idx_transaction_id` (`transaction_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付日志表';
```

### 6. 报告管理表

#### report_templates - 报告模板表
```sql
CREATE TABLE `report_templates` (
  `id` varchar(32) NOT NULL COMMENT '模板ID',
  `name` varchar(100) NOT NULL COMMENT '模板名称',
  `description` text COMMENT '模板描述',
  `category` varchar(50) NOT NULL COMMENT '模板分类',
  `template_content` longtext NOT NULL COMMENT '模板内容',
  `variables` json DEFAULT NULL COMMENT '变量定义',
  `styles` json DEFAULT NULL COMMENT '样式配置',
  `version` int DEFAULT '1' COMMENT '版本号',
  `status` enum('draft','published','archived') DEFAULT 'draft' COMMENT '状态',
  `created_by` varchar(32) NOT NULL COMMENT '创建者ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='报告模板表';
```

#### generated_reports - 生成报告表
```sql
CREATE TABLE `generated_reports` (
  `id` varchar(32) NOT NULL COMMENT '报告ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `test_record_id` varchar(32) NOT NULL COMMENT '测评记录ID',
  `template_id` varchar(32) NOT NULL COMMENT '模板ID',
  `template_name` varchar(100) NOT NULL COMMENT '模板名称',
  `report_content` longtext NOT NULL COMMENT '报告内容',
  `report_data` json DEFAULT NULL COMMENT '报告数据',
  `file_url` varchar(500) DEFAULT NULL COMMENT '文件URL',
  `status` enum('generating','completed','failed') DEFAULT 'generating' COMMENT '状态',
  `error_message` text COMMENT '错误信息',
  `generated_at` timestamp NULL DEFAULT NULL COMMENT '生成时间',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_test_record_id` (`test_record_id`),
  KEY `idx_template_id` (`template_id`),
  KEY `idx_status` (`status`),
  KEY `idx_generated_at` (`generated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='生成报告表';
```

### 7. 数据管理表

#### majors - 专业数据表
```sql
CREATE TABLE `majors` (
  `id` varchar(32) NOT NULL COMMENT '专业ID',
  `code` varchar(20) NOT NULL COMMENT '专业代码',
  `name` varchar(100) NOT NULL COMMENT '专业名称',
  `category` varchar(50) NOT NULL COMMENT '专业类别',
  `level` enum('undergraduate','graduate','doctoral') NOT NULL COMMENT '学历层次',
  `description` text COMMENT '专业描述',
  `career_prospects` text COMMENT '就业前景',
  `required_skills` json DEFAULT NULL COMMENT '所需技能',
  `related_industries` json DEFAULT NULL COMMENT '相关行业',
  `salary_range` json DEFAULT NULL COMMENT '薪资范围',
  `employment_rate` decimal(5,2) DEFAULT NULL COMMENT '就业率',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '状态',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_category` (`category`),
  KEY `idx_level` (`level`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='专业数据表';
```

#### industries - 行业数据表
```sql
CREATE TABLE `industries` (
  `id` varchar(32) NOT NULL COMMENT '行业ID',
  `code` varchar(20) NOT NULL COMMENT '行业代码',
  `name` varchar(100) NOT NULL COMMENT '行业名称',
  `parent_id` varchar(32) DEFAULT NULL COMMENT '父级行业ID',
  `level` int DEFAULT '1' COMMENT '层级',
  `description` text COMMENT '行业描述',
  `growth_trend` enum('growing','stable','declining') DEFAULT 'stable' COMMENT '发展趋势',
  `avg_salary` int DEFAULT NULL COMMENT '平均薪资(分)',
  `job_count` int DEFAULT '0' COMMENT '职位数量',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '状态',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_level` (`level`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='行业数据表';
```

### 8. 系统管理表

#### system_settings - 系统设置表
```sql
CREATE TABLE `system_settings` (
  `id` varchar(32) NOT NULL COMMENT '设置ID',
  `key` varchar(100) NOT NULL COMMENT '设置键',
  `value` text COMMENT '设置值',
  `type` enum('string','number','boolean','json') DEFAULT 'string' COMMENT '值类型',
  `category` varchar(50) DEFAULT 'general' COMMENT '设置分类',
  `description` text COMMENT '设置描述',
  `is_public` tinyint(1) DEFAULT '0' COMMENT '是否公开',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_key` (`key`),
  KEY `idx_category` (`category`),
  KEY `idx_is_public` (`is_public`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统设置表';
```

#### operation_logs - 操作日志表
```sql
CREATE TABLE `operation_logs` (
  `id` varchar(32) NOT NULL COMMENT '日志ID',
  `admin_id` varchar(32) NOT NULL COMMENT '管理员ID',
  `admin_name` varchar(100) NOT NULL COMMENT '管理员姓名',
  `action` varchar(100) NOT NULL COMMENT '操作动作',
  `resource` varchar(100) NOT NULL COMMENT '操作资源',
  `resource_id` varchar(32) DEFAULT NULL COMMENT '资源ID',
  `details` json DEFAULT NULL COMMENT '操作详情',
  `ip_address` varchar(45) NOT NULL COMMENT 'IP地址',
  `user_agent` text COMMENT '用户代理',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_admin_id` (`admin_id`),
  KEY `idx_action` (`action`),
  KEY `idx_resource` (`resource`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';
```

#### sync_tasks - 同步任务表
```sql
CREATE TABLE `sync_tasks` (
  `id` varchar(32) NOT NULL COMMENT '任务ID',
  `type` varchar(50) NOT NULL COMMENT '同步类型',
  `source` varchar(50) NOT NULL COMMENT '数据源',
  `target` varchar(50) NOT NULL COMMENT '目标',
  `status` enum('pending','processing','completed','failed') DEFAULT 'pending' COMMENT '状态',
  `total_count` int DEFAULT '0' COMMENT '总数量',
  `processed_count` int DEFAULT '0' COMMENT '已处理数量',
  `failed_count` int DEFAULT '0' COMMENT '失败数量',
  `config` json DEFAULT NULL COMMENT '配置信息',
  `result` json DEFAULT NULL COMMENT '同步结果',
  `error_message` text COMMENT '错误信息',
  `started_at` timestamp NULL DEFAULT NULL COMMENT '开始时间',
  `completed_at` timestamp NULL DEFAULT NULL COMMENT '完成时间',
  `created_by` varchar(32) NOT NULL COMMENT '创建者ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='同步任务表';
```

## 索引策略

### 主要索引
1. **主键索引**: 所有表都有主键索引
2. **唯一索引**: 用于保证数据唯一性
3. **普通索引**: 用于提高查询性能
4. **复合索引**: 用于多字段查询优化
5. **全文索引**: 用于文本搜索

### 索引优化建议
1. 经常用于WHERE条件的字段建立索引
2. 经常用于ORDER BY的字段建立索引
3. 经常用于JOIN的字段建立索引
4. 避免在小表上建立过多索引
5. 定期分析索引使用情况

## 数据分区策略

### 按时间分区
```sql
-- 操作日志表按月分区
ALTER TABLE operation_logs PARTITION BY RANGE (YEAR(created_at)*100 + MONTH(created_at)) (
  PARTITION p202401 VALUES LESS THAN (202402),
  PARTITION p202402 VALUES LESS THAN (202403),
  -- 更多分区...
  PARTITION p_future VALUES LESS THAN MAXVALUE
);
```

### 按哈希分区
```sql
-- 测评记录表按用户ID哈希分区
ALTER TABLE test_records PARTITION BY HASH(CRC32(user_id)) PARTITIONS 8;
```

## 数据备份策略

### 备份类型
1. **全量备份**: 每日凌晨进行
2. **增量备份**: 每小时进行
3. **二进制日志备份**: 实时备份

### 备份脚本示例
```bash
#!/bin/bash
# 全量备份脚本
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/mysql"
DB_NAME="aisn_admin"

mysqldump -u backup_user -p$BACKUP_PASSWORD \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  $DB_NAME > $BACKUP_DIR/full_backup_$DATE.sql

# 压缩备份文件
gzip $BACKUP_DIR/full_backup_$DATE.sql
```

## 性能优化

### 查询优化
1. 使用EXPLAIN分析查询计划
2. 避免SELECT *，只查询需要的字段
3. 合理使用LIMIT限制结果集
4. 使用适当的JOIN类型

### 配置优化
```ini
# MySQL配置优化
[mysqld]
innodb_buffer_pool_size = 2G
innodb_log_file_size = 256M
innodb_flush_log_at_trx_commit = 2
query_cache_size = 128M
max_connections = 500
```

## 数据迁移

### 迁移脚本
```sql
-- 数据迁移示例
INSERT INTO new_table (field1, field2, field3)
SELECT old_field1, old_field2, CONVERT(old_field3, CHAR)
FROM old_table
WHERE condition;
```

### 版本升级
1. 备份当前数据
2. 执行升级脚本
3. 验证数据完整性
4. 更新应用配置

## 监控指标

### 关键指标
1. **连接数**: 当前连接数/最大连接数
2. **查询性能**: 慢查询数量和执行时间
3. **缓存命中率**: 查询缓存命中率
4. **磁盘使用**: 数据文件和日志文件大小
5. **复制延迟**: 主从复制延迟时间

### 监控脚本
```sql
-- 查看当前连接数
SHOW STATUS LIKE 'Threads_connected';

-- 查看慢查询
SHOW STATUS LIKE 'Slow_queries';

-- 查看缓存命中率
SHOW STATUS LIKE 'Qcache_hits';
SHOW STATUS LIKE 'Qcache_inserts';
```

---

**文档版本**: v1.0.0  
**最后更新**: 2024-01-15  
**维护人员**: AISN开发团队