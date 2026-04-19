# 领涯甄选管理后台

领涯甄选高考志愿填报指导管理系统 - 基于 Vue 3 + TypeScript + Element Plus 构建的现代化管理后台。

## 技术栈

- **前端框架**: Vue 3.4 + TypeScript 5.3
- **构建工具**: Vite 5.0
- **UI 组件库**: Element Plus 2.4
- **状态管理**: Pinia 2.1
- **路由管理**: Vue Router 4.2
- **图表库**: ECharts 5.4
- **云服务**: 腾讯云开发 (CloudBase)

## 功能模块

- 📊 **数据概览** - 用户统计、测评数据分析、实时数据监控
- 👥 **用户管理** - 用户信息查看、状态管理、数据导出
- 📝 **试题管理** - 题库管理、维度配置、试卷管理
- 🎓 **专业管理** - 专业数据维护、维度匹配、导入导出
- 📰 **内容管理** - 新闻资讯、轮播图、专家团队管理
- 🔐 **系统管理** - 管理员账号、权限控制、系统配置

## 本地部署指南

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0
- Git

### 安装步骤

1. **克隆项目**

```bash
git clone git@github.com:rouicezar/AdminPage.git
cd AdminPage
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

复制环境变量模板并修改：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置必要的环境变量：

```env
# 应用基础配置
VITE_APP_TITLE=领涯甄选管理后台
VITE_APP_VERSION=1.0.0

# 开发环境配置
VITE_MOCK_API=false
VITE_DEBUG_MODE=true
```

4. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:3000 进入管理后台。

5. **构建生产版本**

```bash
npm run build
```

构建产物将输出到 `dist/` 目录。

### 开发命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 类型检查
npm run type-check

# 代码检查
npm run lint

# 代码格式化
npm run format

# 预览构建结果
npm run preview
```

## 腾讯云服务器部署指南

### 前置条件

- 已购买腾讯云服务器（CVM）
- 已配置安全组开放 80/443 端口
- 已备案域名（可选，但推荐）
- 已开通腾讯云开发服务

### 方式一：Nginx + 静态托管（推荐）

#### 1. 服务器环境准备

```bash
# 更新系统
sudo yum update -y

# 安装 Nginx
sudo yum install nginx -y

# 启动 Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 安装 Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install nodejs -y

# 验证安装
node -v
npm -v
```

#### 2. 上传代码并构建

```bash
# 创建项目目录
sudo mkdir -p /var/www/admin
sudo chown -R $USER:$USER /var/www/admin

# 克隆代码
cd /var/www
git clone git@github.com:rouicezar/AdminPage.git admin
cd admin

# 安装依赖并构建
npm install
npm run build
```

#### 3. 配置 Nginx

创建 Nginx 配置文件：

```bash
sudo vim /etc/nginx/conf.d/admin.conf
```

添加以下内容：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名或服务器IP

    root /var/www/admin/dist;
    index index.html;

    # 开启 gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    gzip_min_length 1000;

    # 静态资源缓存
    location /assets {
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }

    # Vue Router history 模式支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 安全头配置
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

重启 Nginx：

```bash
# 测试配置
sudo nginx -t

# 重启服务
sudo systemctl restart nginx
```

#### 4. 配置 HTTPS（推荐）

使用 Let's Encrypt 免费证书：

```bash
# 安装 certbot
sudo yum install certbot python3-certbot-nginx -y

# 申请证书
sudo certbot --nginx -d your-domain.com

# 自动续期测试
sudo certbot renew --dry-run
```

### 方式二：Docker 部署

#### 1. 创建 Dockerfile

项目已包含 `Dockerfile`，可直接使用。

#### 2. 构建并运行容器

```bash
# 构建镜像
docker build -t lingya-admin:latest .

# 运行容器
docker run -d \
  --name lingya-admin \
  -p 3000:80 \
  --restart unless-stopped \
  lingya-admin:latest
```

#### 3. 使用 Docker Compose（推荐）

```bash
# 使用项目提供的 docker-compose.yml
docker-compose up -d
```

### 方式三：腾讯云静态网站托管

#### 1. 开通静态网站托管

1. 登录腾讯云控制台
2. 进入「云开发 CloudBase」
3. 选择环境 -> 静态网站托管
4. 开通服务

#### 2. 上传构建产物

```bash
# 本地构建
npm run build

# 使用 cloudbase CLI 上传
npm install -g @cloudbase/cli
tcb login
tcb hosting:deploy dist -e your-env-id
```

#### 3. 配置自定义域名

在云开发控制台 -> 静态网站托管 -> 自定义域名中添加域名并配置 DNS 解析。

### 云函数配置

管理后台依赖以下腾讯云云函数：

| 云函数 | 功能 |
|--------|------|
| `admin-auth` | 管理员认证 |
| `admin` | 用户管理 |
| `content-admin` | 内容管理 |
| `paper` | 试题管理 |
| `import-majors` | 专业数据管理 |

#### 部署云函数

1. 安装微信开发者工具 CLI
2. 在小程序项目目录执行：

```bash
# 部署单个云函数
wxcloud functions:deploy --names admin-auth,admin,content-admin,paper,import-majors

# 或在微信开发者工具中右键云函数目录 -> 上传并部署
```

#### 配置环境变量

在云函数配置中添加环境变量：

```
ADMIN_JWT_SECRET=your-secure-jwt-secret-key
```

⚠️ **注意**：所有需要验证 JWT 的云函数必须配置相同的 `ADMIN_JWT_SECRET`。

### 数据库集合

确保以下云数据库集合已创建：

- `admins` - 管理员账号
- `users` - 小程序用户
- `news` - 新闻资讯
- `majors` - 专业数据
- `papers` - 试卷数据
- `dimensions` - 维度配置
- `banners` - 轮播图
- `experts` - 专家团队

## 环境变量说明

| 变量名 | 说明 | 必填 |
|--------|------|------|
| `VITE_APP_TITLE` | 应用标题 | 否 |
| `VITE_APP_VERSION` | 应用版本 | 否 |
| `VITE_API_BASE_URL` | API 基础地址 | 否 |
| `VITE_MOCK_API` | 是否使用 Mock 数据 | 否 |
| `VITE_DEBUG_MODE` | 调试模式 | 否 |

## 常见问题

### 1. 登录失败：Token验证失败

**原因**：云函数 `ADMIN_JWT_SECRET` 环境变量未配置或不一致。

**解决**：在云开发控制台为所有相关云函数配置相同的 `ADMIN_JWT_SECRET` 环境变量。

### 2. 数据加载失败

**原因**：云函数未部署或数据库权限未配置。

**解决**：
1. 确保相关云函数已部署
2. 检查数据库安全规则，允许云函数访问

### 3. 开发环境跨域问题

**原因**：CSP 策略阻止第三方 API 请求。

**解决**：项目已在 `vite.config.ts` 中注释掉 CSP 配置，开发环境不应启用 CSP。

## 项目结构

```
adminpage/
├── public/              # 静态资源
├── src/
│   ├── api/             # API 接口
│   ├── components/      # 公共组件
│   ├── config/          # 配置文件
│   ├── router/          # 路由配置
│   ├── stores/          # Pinia 状态
│   ├── styles/          # 全局样式
│   ├── types/           # TypeScript 类型
│   ├── utils/           # 工具函数
│   └── views/           # 页面组件
├── .env.example         # 环境变量模板
├── vite.config.ts       # Vite 配置
├── tsconfig.json        # TypeScript 配置
└── package.json         # 项目配置
```

## 更新日志

### v1.0.0
- 初始版本发布
- 完成用户管理、试题管理、专业管理等核心功能
- 对接腾讯云开发后端服务

## 许可证

[MIT](LICENSE)

## 联系方式

如有问题，请提交 [Issue](https://github.com/rouicezar/AdminPage/issues)。
