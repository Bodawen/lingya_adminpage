# 🚀 腾讯云登录问题修复指南

## 问题原因
生产环境构建时，模拟数据判断逻辑错误，导致仍然尝试访问真实API而不是使用模拟数据。

## 🔧 修复内容
1. **修复了模拟数据判断逻辑** - 现在生产环境也能正确使用模拟数据
2. **创建了生产环境配置文件** - `.env.production` 确保生产环境使用模拟数据
3. **优化了环境变量检测** - 更可靠的模拟数据启用逻辑

## 📋 腾讯云更新步骤

### 1. SSH连接到服务器
```bash
ssh root@your-server-ip
```

### 2. 进入项目目录
```bash
cd /path/to/your/adminpage
```

### 3. 拉取最新修复
```bash
git pull origin main
```

### 4. 确认关键文件存在
```bash
# 检查环境配置文件
ls -la .env*
# 应该看到：
# .env
# .env.production

# 查看生产环境配置
cat .env.production
```

### 5. 清理并重新构建
```bash
# 清理旧的构建文件
rm -rf dist/

# 重新安装依赖（确保最新）
npm install

# 生产环境构建
npm run build
```

### 6. 重启服务
根据您的部署方式：

**Nginx + 静态文件：**
```bash
sudo systemctl reload nginx
```

**PM2：**
```bash
pm2 restart all
```

**Docker：**
```bash
docker-compose down
docker-compose up -d --build
```

## ✅ 验证修复

### 1. 访问管理后台
打开浏览器访问您的腾讯云管理后台URL

### 2. 检查浏览器控制台
按F12打开开发者工具，查看Console标签页，应该看到：
```
Environment check: {
  isDev: false,
  VITE_API_BASE_URL: undefined,
  VITE_MOCK_API: "true",
  hasMockEnabled: true,
  hasApiUrl: false,
  useMock: true
}
```

### 3. 尝试登录
- 用户名：`admin`
- 密码：`123456`

应该看到控制台输出：
```
Mock API called: { url: "/admin-auth", data: {...} }
Returning mock login data
```

### 4. 登录成功
登录成功后应该跳转到仪表板，显示模拟的管理员信息。

## 🆘 如果仍有问题

### 检查构建输出
```bash
# 检查构建后的文件是否包含正确的环境变量
grep -r "VITE_MOCK_API" dist/
```

### 强制清除缓存
```bash
# 清除浏览器缓存
# 在浏览器中按 Ctrl+Shift+R 强制刷新

# 清除Nginx缓存
sudo nginx -s reload
```

### 检查网络请求
在浏览器开发者工具的Network标签页中，确认：
- 登录请求没有发送到 `/api/admin-auth`
- 没有出现404或405错误
- 控制台显示 "Mock API called"

## 📞 技术支持
如果按照以上步骤操作后仍有问题，请提供：
1. 浏览器控制台的完整日志
2. Network标签页中的请求详情
3. 服务器上 `.env.production` 文件的内容

## 🎯 关键修复点
- ✅ 修复了生产环境模拟数据判断逻辑
- ✅ 创建了专用的生产环境配置
- ✅ 确保环境变量正确传递到构建文件
- ✅ 优化了调试日志输出

现在您的腾讯云部署应该可以正常使用 `admin` / `123456` 登录了！