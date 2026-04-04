# 🔧 登录问题调试指南

## 问题现象
- 登录时出现405错误
- 任何用户名密码都无法登录

## 问题原因
1. **API代理配置问题**: Vite配置了代理到不存在的后端服务
2. **模拟数据未生效**: 环境变量配置导致模拟数据没有启用

## 解决方案

### 1. 已创建的修复
- ✅ 创建了 `.env` 文件，确保使用模拟数据
- ✅ 添加了调试日志到 `request.ts`
- ✅ 修复了模拟数据的判断逻辑

### 2. 验证步骤

#### 步骤1: 重启开发服务器
```bash
cd adminpage
npm run dev
```

#### 步骤2: 检查浏览器控制台
打开浏览器开发者工具，查看控制台输出：
- 应该看到 "Environment check" 日志
- `useMock` 应该为 `true`
- 登录时应该看到 "Mock API called" 日志

#### 步骤3: 尝试登录
使用任意用户名密码登录：
- 用户名: `admin`
- 密码: `123456`

### 3. 如果仍然有问题

#### 检查环境变量
确保 `.env` 文件存在且内容正确：
```bash
# 检查文件是否存在
ls -la adminpage/.env

# 查看文件内容
cat adminpage/.env
```

#### 检查Vite配置
如果模拟数据仍然不工作，可以临时修改 `vite.config.ts`：
```typescript
// 临时禁用代理
proxy: {
  // '/api': {
  //   target: process.env.VITE_API_BASE_URL || 'http://localhost:8080',
  //   changeOrigin: true,
  //   rewrite: (path) => path.replace(/^\/api/, ''),
  // },
},
```

### 4. 预期结果
- ✅ 控制台显示 `useMock: true`
- ✅ 登录请求显示 "Mock API called"
- ✅ 登录成功，跳转到仪表板
- ✅ 显示模拟的管理员信息

## 测试用户信息
登录成功后应该看到：
- **用户名**: admin
- **姓名**: 系统管理员
- **邮箱**: admin@aisn.com
- **角色**: super_admin

## 故障排查

### 如果还是405错误
1. 清除浏览器缓存
2. 重启开发服务器
3. 检查网络请求是否被代理

### 如果模拟数据不工作
1. 检查 `.env` 文件是否正确
2. 确认 `VITE_API_BASE_URL` 未设置
3. 查看控制台日志确认 `useMock` 为 `true`

### 如果登录成功但页面空白
1. 检查路由配置
2. 查看控制台是否有JavaScript错误
3. 确认仪表板组件是否正确加载