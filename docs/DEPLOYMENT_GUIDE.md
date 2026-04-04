# AISN 管理员模块部署运维指南

## 部署概述

本文档详细描述了AISN管理员模块的部署流程、环境配置、监控方案和运维操作。

## 系统架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   用户浏览器     │    │   CDN/负载均衡   │    │   Web服务器     │
│                │────│                │────│   (Nginx)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                       │
                                              ┌─────────────────┐
                                              │   应用服务器     │
                                              │   (Node.js)    │
                                              └─────────────────┘
                                                       │
                                              ┌─────────────────┐
                                              │   数据库服务器   │
                                              │   (MySQL)      │
                                              └─────────────────┘
```

## 环境要求

### 硬件要求

#### 生产环境
- **CPU**: 4核心以上
- **内存**: 8GB以上
- **存储**: 100GB SSD以上
- **网络**: 100Mbps以上带宽

#### 开发环境
- **CPU**: 2核心以上
- **内存**: 4GB以上
- **存储**: 50GB以上
- **网络**: 10Mbps以上带宽

### 软件要求

#### 基础环境
- **操作系统**: Ubuntu 20.04 LTS / CentOS 8
- **Node.js**: 18.x LTS
- **npm**: 9.x
- **MySQL**: 8.0+
- **Nginx**: 1.20+
- **Redis**: 6.2+ (可选，用于缓存)

#### 开发工具
- **Git**: 2.30+
- **PM2**: 5.x (进程管理)
- **Docker**: 20.x (可选)

## 部署流程

### 1. 服务器准备

#### 创建部署用户
```bash
# 创建部署用户
sudo useradd -m -s /bin/bash deploy
sudo usermod -aG sudo deploy

# 设置SSH密钥
sudo -u deploy mkdir -p /home/deploy/.ssh
sudo -u deploy chmod 700 /home/deploy/.ssh
# 将公钥添加到 /home/deploy/.ssh/authorized_keys
```

#### 安装基础软件
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装基础工具
sudo apt install -y curl wget git vim htop

# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 安装MySQL
sudo apt install -y mysql-server mysql-client

# 安装Nginx
sudo apt install -y nginx

# 安装PM2
sudo npm install -g pm2
```

### 2. 数据库配置

#### MySQL配置
```bash
# 安全配置
sudo mysql_secure_installation

# 创建数据库和用户
sudo mysql -u root -p
```

```sql
-- 创建数据库
CREATE DATABASE aisn_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'aisn_admin'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON aisn_admin.* TO 'aisn_admin'@'localhost';
FLUSH PRIVILEGES;
```

#### 数据库优化配置
```bash
# 编辑MySQL配置
sudo vim /etc/mysql/mysql.conf.d/mysqld.cnf
```

```ini
[mysqld]
# 基础配置
bind-address = 127.0.0.1
port = 3306
max_connections = 500
max_allowed_packet = 64M

# InnoDB配置
innodb_buffer_pool_size = 2G
innodb_log_file_size = 256M
innodb_log_buffer_size = 16M
innodb_flush_log_at_trx_commit = 2
innodb_file_per_table = 1

# 查询缓存
query_cache_type = 1
query_cache_size = 128M
query_cache_limit = 2M

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# 二进制日志
log_bin = /var/log/mysql/mysql-bin.log
binlog_format = ROW
expire_logs_days = 7
```

### 3. 应用部署

#### 代码部署
```bash
# 切换到部署用户
sudo su - deploy

# 克隆代码
git clone https://github.com/your-org/aisn-admin.git /home/deploy/aisn-admin
cd /home/deploy/aisn-admin

# 安装依赖
npm install --production

# 构建应用
npm run build
```

#### 环境配置
```bash
# 创建环境配置文件
cp .env.example .env.production
vim .env.production
```

```bash
# 生产环境配置
NODE_ENV=production
PORT=3001

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=aisn_admin
DB_USER=aisn_admin
DB_PASSWORD=your_strong_password

# JWT配置
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# 微信配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# 文件上传配置
UPLOAD_PATH=/home/deploy/uploads
MAX_FILE_SIZE=10485760

# 邮件配置
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASSWORD=your_smtp_password

# Redis配置 (可选)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# 日志配置
LOG_LEVEL=info
LOG_PATH=/home/deploy/logs
```

#### PM2配置
```bash
# 创建PM2配置文件
vim ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'aisn-admin',
    script: './dist/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: '/home/deploy/logs/pm2-error.log',
    out_file: '/home/deploy/logs/pm2-out.log',
    log_file: '/home/deploy/logs/pm2-combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max_old_space_size=1024'
  }]
}
```

### 4. Nginx配置

#### 创建Nginx配置
```bash
sudo vim /etc/nginx/sites-available/aisn-admin
```

```nginx
server {
    listen 80;
    server_name admin.aisn.com;
    
    # 重定向到HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name admin.aisn.com;
    
    # SSL证书配置
    ssl_certificate /etc/ssl/certs/aisn.com.crt;
    ssl_certificate_key /etc/ssl/private/aisn.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # 安全头
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # 静态文件
    location / {
        root /home/deploy/aisn-admin/dist;
        try_files $uri $uri/ /index.html;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # API代理
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
    
    # 文件上传
    location /uploads/ {
        alias /home/deploy/uploads/;
        expires 1y;
        add_header Cache-Control "public";
    }
    
    # 日志配置
    access_log /var/log/nginx/aisn-admin.access.log;
    error_log /var/log/nginx/aisn-admin.error.log;
    
    # 限制请求大小
    client_max_body_size 10M;
}
```

#### 启用站点
```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/aisn-admin /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
```

### 5. SSL证书配置

#### 使用Let's Encrypt
```bash
# 安装Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d admin.aisn.com

# 设置自动续期
sudo crontab -e
# 添加以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

### 6. 启动服务

#### 启动应用
```bash
# 切换到部署用户
sudo su - deploy
cd /home/deploy/aisn-admin

# 启动PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 设置开机自启
```bash
# 启用服务
sudo systemctl enable mysql
sudo systemctl enable nginx
sudo systemctl enable pm2-deploy
```

## 监控配置

### 1. 系统监控

#### 安装监控工具
```bash
# 安装htop和iotop
sudo apt install -y htop iotop

# 安装Netdata (可选)
bash <(curl -Ss https://my-netdata.io/kickstart.sh)
```

#### 监控脚本
```bash
#!/bin/bash
# 系统监控脚本 /home/deploy/scripts/monitor.sh

# 检查磁盘使用率
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "警告: 磁盘使用率超过80%: $DISK_USAGE%" | mail -s "磁盘空间警告" admin@aisn.com
fi

# 检查内存使用率
MEM_USAGE=$(free | awk 'NR==2{printf "%.2f", $3*100/$2}')
if (( $(echo "$MEM_USAGE > 80" | bc -l) )); then
    echo "警告: 内存使用率超过80%: $MEM_USAGE%" | mail -s "内存使用警告" admin@aisn.com
fi

# 检查MySQL状态
if ! systemctl is-active --quiet mysql; then
    echo "错误: MySQL服务已停止" | mail -s "MySQL服务警告" admin@aisn.com
fi

# 检查Nginx状态
if ! systemctl is-active --quiet nginx; then
    echo "错误: Nginx服务已停止" | mail -s "Nginx服务警告" admin@aisn.com
fi

# 检查应用状态
if ! pm2 list | grep -q "online"; then
    echo "错误: 应用服务异常" | mail -s "应用服务警告" admin@aisn.com
fi
```

#### 设置定时任务
```bash
# 编辑crontab
crontab -e

# 添加监控任务
*/5 * * * * /home/deploy/scripts/monitor.sh
0 2 * * * /home/deploy/scripts/backup.sh
0 3 * * 0 /home/deploy/scripts/cleanup.sh
```

### 2. 应用监控

#### PM2监控
```bash
# 查看应用状态
pm2 status

# 查看日志
pm2 logs

# 查看监控面板
pm2 monit

# 重启应用
pm2 restart aisn-admin

# 重载应用 (零停机)
pm2 reload aisn-admin
```

#### 日志管理
```bash
# 日志轮转配置
sudo vim /etc/logrotate.d/aisn-admin
```

```
/home/deploy/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 deploy deploy
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 3. 数据库监控

#### MySQL监控脚本
```bash
#!/bin/bash
# MySQL监控脚本 /home/deploy/scripts/mysql_monitor.sh

# 检查连接数
CONNECTIONS=$(mysql -u monitor -p$MONITOR_PASSWORD -e "SHOW STATUS LIKE 'Threads_connected';" | awk 'NR==2 {print $2}')
MAX_CONNECTIONS=$(mysql -u monitor -p$MONITOR_PASSWORD -e "SHOW VARIABLES LIKE 'max_connections';" | awk 'NR==2 {print $2}')
CONNECTION_USAGE=$((CONNECTIONS * 100 / MAX_CONNECTIONS))

if [ $CONNECTION_USAGE -gt 80 ]; then
    echo "警告: MySQL连接数使用率超过80%: $CONNECTION_USAGE%" | mail -s "MySQL连接警告" admin@aisn.com
fi

# 检查慢查询
SLOW_QUERIES=$(mysql -u monitor -p$MONITOR_PASSWORD -e "SHOW STATUS LIKE 'Slow_queries';" | awk 'NR==2 {print $2}')
if [ $SLOW_QUERIES -gt 100 ]; then
    echo "警告: 慢查询数量过多: $SLOW_QUERIES" | mail -s "MySQL慢查询警告" admin@aisn.com
fi
```

## 备份策略

### 1. 数据库备份

#### 全量备份脚本
```bash
#!/bin/bash
# 数据库备份脚本 /home/deploy/scripts/backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/deploy/backups"
DB_NAME="aisn_admin"
DB_USER="backup_user"
DB_PASSWORD="backup_password"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 执行备份
mysqldump -u $DB_USER -p$DB_PASSWORD \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    --hex-blob \
    $DB_NAME > $BACKUP_DIR/db_backup_$DATE.sql

# 压缩备份文件
gzip $BACKUP_DIR/db_backup_$DATE.sql

# 删除7天前的备份
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +7 -delete

# 上传到云存储 (可选)
# aws s3 cp $BACKUP_DIR/db_backup_$DATE.sql.gz s3://your-backup-bucket/
```

### 2. 文件备份

#### 应用文件备份
```bash
#!/bin/bash
# 文件备份脚本 /home/deploy/scripts/file_backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/deploy/backups"
APP_DIR="/home/deploy/aisn-admin"
UPLOAD_DIR="/home/deploy/uploads"

# 备份应用文件
tar -czf $BACKUP_DIR/app_backup_$DATE.tar.gz -C $APP_DIR .

# 备份上传文件
tar -czf $BACKUP_DIR/uploads_backup_$DATE.tar.gz -C $UPLOAD_DIR .

# 删除30天前的备份
find $BACKUP_DIR -name "*_backup_*.tar.gz" -mtime +30 -delete
```

## 部署自动化

### 1. 部署脚本

#### 自动部署脚本
```bash
#!/bin/bash
# 自动部署脚本 /home/deploy/scripts/deploy.sh

set -e

APP_DIR="/home/deploy/aisn-admin"
BACKUP_DIR="/home/deploy/backups"
DATE=$(date +%Y%m%d_%H%M%S)

echo "开始部署..."

# 备份当前版本
echo "备份当前版本..."
tar -czf $BACKUP_DIR/app_backup_before_deploy_$DATE.tar.gz -C $APP_DIR .

# 拉取最新代码
echo "拉取最新代码..."
cd $APP_DIR
git pull origin main

# 安装依赖
echo "安装依赖..."
npm install --production

# 构建应用
echo "构建应用..."
npm run build

# 重启应用
echo "重启应用..."
pm2 reload aisn-admin

# 等待应用启动
sleep 10

# 检查应用状态
if pm2 list | grep -q "online"; then
    echo "部署成功!"
else
    echo "部署失败，回滚到之前版本..."
    tar -xzf $BACKUP_DIR/app_backup_before_deploy_$DATE.tar.gz -C $APP_DIR
    pm2 reload aisn-admin
    exit 1
fi
```

### 2. CI/CD配置

#### GitHub Actions配置
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Build application
      run: npm run build
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /home/deploy/aisn-admin
          git pull origin main
          npm install --production
          npm run build
          pm2 reload aisn-admin
```

## 性能优化

### 1. 数据库优化

#### 查询优化
```sql
-- 分析慢查询
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;

-- 查看索引使用情况
SHOW INDEX FROM users;

-- 分析查询计划
EXPLAIN SELECT * FROM users WHERE status = 'active';
```

#### 配置优化
```ini
# MySQL性能优化配置
[mysqld]
# 连接配置
max_connections = 500
max_connect_errors = 1000
wait_timeout = 600
interactive_timeout = 600

# 缓存配置
query_cache_size = 256M
query_cache_type = 1
query_cache_limit = 4M

# InnoDB配置
innodb_buffer_pool_size = 4G
innodb_log_file_size = 512M
innodb_log_buffer_size = 32M
innodb_flush_log_at_trx_commit = 2
innodb_file_per_table = 1
innodb_open_files = 400
```

### 2. 应用优化

#### Node.js优化
```javascript
// PM2配置优化
module.exports = {
  apps: [{
    name: 'aisn-admin',
    script: './dist/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    max_memory_restart: '1G',
    node_args: [
      '--max_old_space_size=1024',
      '--optimize-for-size'
    ],
    env: {
      NODE_ENV: 'production',
      UV_THREADPOOL_SIZE: 128
    }
  }]
}
```

#### 缓存策略
```javascript
// Redis缓存配置
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
  db: 0,
  retry_strategy: (options) => {
    if (options.error && options.error.code === 'ECONNREFUSED') {
      return new Error('Redis服务器拒绝连接');
    }
    if (options.total_retry_time > 1000 * 60 * 60) {
      return new Error('重试时间已用尽');
    }
    if (options.attempt > 10) {
      return undefined;
    }
    return Math.min(options.attempt * 100, 3000);
  }
});
```

### 3. Nginx优化

#### 性能配置
```nginx
# Nginx性能优化
worker_processes auto;
worker_connections 1024;

# 启用gzip压缩
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types
    text/plain
    text/css
    text/xml
    text/javascript
    application/javascript
    application/xml+rss
    application/json;

# 启用缓存
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# 启用HTTP/2
listen 443 ssl http2;

# 连接保持
keepalive_timeout 65;
keepalive_requests 100;
```

## 故障排查

### 1. 常见问题

#### 应用无法启动
```bash
# 检查端口占用
netstat -tlnp | grep :3001

# 检查PM2状态
pm2 status
pm2 logs aisn-admin --lines 50

# 检查环境变量
pm2 env 0
```

#### 数据库连接失败
```bash
# 检查MySQL状态
systemctl status mysql

# 检查连接
mysql -u aisn_admin -p -h localhost

# 查看错误日志
tail -f /var/log/mysql/error.log
```

#### Nginx配置错误
```bash
# 测试配置
nginx -t

# 查看错误日志
tail -f /var/log/nginx/error.log

# 重新加载配置
nginx -s reload
```

### 2. 日志分析

#### 应用日志
```bash
# 查看PM2日志
pm2 logs aisn-admin

# 查看错误日志
tail -f /home/deploy/logs/error.log

# 搜索特定错误
grep -i "error" /home/deploy/logs/*.log
```

#### 系统日志
```bash
# 查看系统日志
journalctl -u nginx -f
journalctl -u mysql -f

# 查看内核日志
dmesg | tail
```

## 安全配置

### 1. 防火墙配置

#### UFW配置
```bash
# 启用UFW
sudo ufw enable

# 允许SSH
sudo ufw allow ssh

# 允许HTTP和HTTPS
sudo ufw allow 80
sudo ufw allow 443

# 允许MySQL (仅本地)
sudo ufw allow from 127.0.0.1 to any port 3306

# 查看状态
sudo ufw status
```

### 2. 安全加固

#### SSH安全配置
```bash
# 编辑SSH配置
sudo vim /etc/ssh/sshd_config
```

```
# 禁用root登录
PermitRootLogin no

# 禁用密码登录
PasswordAuthentication no

# 更改默认端口
Port 2222

# 限制用户
AllowUsers deploy

# 设置超时时间
ClientAliveInterval 300
ClientAliveCountMax 2
```

#### 应用安全配置
```javascript
// 安全中间件配置
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// 安全头
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// 限流
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP 100次请求
  message: '请求过于频繁，请稍后再试'
});
app.use('/api/', limiter);
```

## 维护操作

### 1. 定期维护

#### 系统更新
```bash
#!/bin/bash
# 系统更新脚本 /home/deploy/scripts/update.sh

# 更新系统包
sudo apt update && sudo apt upgrade -y

# 更新Node.js包
npm update -g

# 清理系统
sudo apt autoremove -y
sudo apt autoclean

# 重启服务
sudo systemctl restart nginx
pm2 restart all
```

#### 数据库维护
```sql
-- 优化表
OPTIMIZE TABLE users, news, papers, orders;

-- 分析表
ANALYZE TABLE users, news, papers, orders;

-- 检查表
CHECK TABLE users, news, papers, orders;

-- 修复表 (如果需要)
REPAIR TABLE table_name;
```

### 2. 容量规划

#### 磁盘空间监控
```bash
#!/bin/bash
# 磁盘清理脚本 /home/deploy/scripts/cleanup.sh

# 清理日志文件
find /home/deploy/logs -name "*.log" -mtime +30 -delete
find /var/log -name "*.log.*.gz" -mtime +30 -delete

# 清理临时文件
find /tmp -type f -mtime +7 -delete

# 清理npm缓存
npm cache clean --force

# 清理PM2日志
pm2 flush

# 清理MySQL二进制日志
mysql -u root -p -e "PURGE BINARY LOGS BEFORE DATE_SUB(NOW(), INTERVAL 7 DAY);"
```

---

**文档版本**: v1.0.0  
**最后更新**: 2024-01-15  
**维护人员**: AISN开发团队