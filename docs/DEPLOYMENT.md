# AISN管理系统部署文档

## 系统要求

### 硬件要求
- CPU: 2核心以上
- 内存: 4GB以上
- 存储: 50GB以上可用空间
- 网络: 稳定的互联网连接

### 软件要求
- 操作系统: Ubuntu 20.04+ / CentOS 8+ / RHEL 8+
- Docker: 20.10+
- Docker Compose: 2.0+
- Nginx: 1.18+ (可选，如果不使用容器化Nginx)

## 部署步骤

### 1. 环境准备

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安装Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.12.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 创建部署目录
sudo mkdir -p /opt/aisn-admin
sudo chown $USER:$USER /opt/aisn-admin
```

### 2. 配置文件准备

```bash
cd /opt/aisn-admin

# 复制配置文件
cp docker-compose.yml ./
cp nginx.conf ./
cp .env.production ./.env

# 修改环境变量
vim .env
```

### 3. 启动服务

```bash
# 拉取镜像
docker-compose pull

# 启动服务
docker-compose up -d

# 查看服务状态
docker-compose ps
```

### 4. 验证部署

```bash
# 检查服务健康状态
curl http://localhost/health

# 查看日志
docker-compose logs -f frontend
docker-compose logs -f backend
```

## 配置说明

### 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| NODE_ENV | 运行环境 | production |
| VITE_API_BASE_URL | API基础URL | https://api.aisn.com |
| MYSQL_ROOT_PASSWORD | MySQL root密码 | - |
| MYSQL_DATABASE | 数据库名 | aisn_admin |
| REDIS_PASSWORD | Redis密码 | - |

### 端口配置

| 服务 | 端口 | 说明 |
|------|------|------|
| Frontend | 80 | Web界面 |
| Backend | 3000 | API服务 |
| MySQL | 3306 | 数据库 |
| Redis | 6379 | 缓存 |
| Prometheus | 9090 | 监控 |
| Grafana | 3001 | 可视化 |

## 监控配置

### Prometheus监控

访问 `http://your-domain:9090` 查看Prometheus监控面板。

主要监控指标：
- HTTP请求响应时间
- 错误率
- 系统资源使用率
- 数据库性能

### Grafana可视化

访问 `http://your-domain:3001` 查看Grafana仪表板。

默认登录信息：
- 用户名: admin
- 密码: admin

### 日志管理

```bash
# 查看应用日志
docker-compose logs -f frontend
docker-compose logs -f backend

# 查看系统日志
sudo journalctl -u docker -f

# 日志轮转配置
sudo vim /etc/logrotate.d/docker
```

## 备份与恢复

### 数据库备份

```bash
# 创建备份
docker-compose exec database mysqldump -u root -p aisn_admin > backup.sql

# 恢复备份
docker-compose exec -T database mysql -u root -p aisn_admin < backup.sql
```

### 文件备份

```bash
# 备份配置文件
tar -czf config-backup.tar.gz docker-compose.yml nginx.conf .env

# 备份上传文件
tar -czf uploads-backup.tar.gz uploads/
```

## 更新部署

### 自动更新

```bash
# 使用部署脚本
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### 手动更新

```bash
# 拉取最新镜像
docker-compose pull

# 重启服务
docker-compose up -d

# 清理旧镜像
docker system prune -f
```

## 故障排除

### 常见问题

1. **服务无法启动**
   ```bash
   # 检查端口占用
   sudo netstat -tlnp | grep :80
   
   # 检查磁盘空间
   df -h
   
   # 检查内存使用
   free -h
   ```

2. **数据库连接失败**
   ```bash
   # 检查数据库状态
   docker-compose exec database mysql -u root -p -e "SELECT 1"
   
   # 重启数据库
   docker-compose restart database
   ```

3. **前端页面无法访问**
   ```bash
   # 检查Nginx配置
   docker-compose exec frontend nginx -t
   
   # 重启前端服务
   docker-compose restart frontend
   ```

### 性能优化

1. **数据库优化**
   - 配置合适的缓冲池大小
   - 启用查询缓存
   - 定期优化表结构

2. **缓存优化**
   - 配置Redis持久化
   - 设置合适的过期时间
   - 监控缓存命中率

3. **前端优化**
   - 启用Gzip压缩
   - 配置静态资源缓存
   - 使用CDN加速

## 安全配置

### SSL证书

```bash
# 使用Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 防火墙配置

```bash
# 配置UFW防火墙
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 访问控制

```bash
# 限制管理端口访问
sudo ufw allow from 192.168.1.0/24 to any port 3001
sudo ufw allow from 192.168.1.0/24 to any port 9090
```

## 联系支持

如果遇到部署问题，请联系技术支持：
- 邮箱: support@aisn.com
- 电话: 400-123-4567
- 文档: https://docs.aisn.com