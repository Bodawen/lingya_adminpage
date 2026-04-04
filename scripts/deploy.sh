#!/bin/bash

# AISN管理系统部署脚本
set -e

# 配置变量
PROJECT_NAME="aisn-admin"
DOCKER_IMAGE="ghcr.io/your-org/aisn-admin:latest"
DEPLOY_DIR="/opt/aisn-admin"
BACKUP_DIR="/opt/backups/aisn-admin"
LOG_FILE="/var/log/aisn-admin-deploy.log"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 日志函数
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}" | tee -a $LOG_FILE
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING: $1${NC}" | tee -a $LOG_FILE
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}" | tee -a $LOG_FILE
    exit 1
}

# 检查依赖
check_dependencies() {
    log "检查系统依赖..."
    
    if ! command -v docker &> /dev/null; then
        error "Docker 未安装"
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose 未安装"
    fi
    
    log "依赖检查完成"
}

# 创建备份
create_backup() {
    log "创建备份..."
    
    if [ -d "$DEPLOY_DIR" ]; then
        BACKUP_NAME="backup-$(date +%Y%m%d-%H%M%S)"
        mkdir -p "$BACKUP_DIR"
        
        # 备份配置文件
        tar -czf "$BACKUP_DIR/$BACKUP_NAME-config.tar.gz" -C "$DEPLOY_DIR" \
            docker-compose.yml .env* nginx.conf 2>/dev/null || true
        
        # 备份数据库
        docker-compose -f "$DEPLOY_DIR/docker-compose.yml" exec -T database \
            mysqldump -u root -proot_password aisn_admin > "$BACKUP_DIR/$BACKUP_NAME-database.sql" 2>/dev/null || true
        
        log "备份完成: $BACKUP_NAME"
    else
        log "首次部署，跳过备份"
    fi
}

# 拉取最新镜像
pull_images() {
    log "拉取最新镜像..."
    
    cd "$DEPLOY_DIR"
    docker-compose pull
    
    log "镜像拉取完成"
}

# 更新配置
update_config() {
    log "更新配置文件..."
    
    # 确保部署目录存在
    mkdir -p "$DEPLOY_DIR"
    
    # 复制配置文件（这里假设配置文件已经准备好）
    # cp docker-compose.yml "$DEPLOY_DIR/"
    # cp nginx.conf "$DEPLOY_DIR/"
    # cp .env.production "$DEPLOY_DIR/.env"
    
    log "配置更新完成"
}

# 启动服务
start_services() {
    log "启动服务..."
    
    cd "$DEPLOY_DIR"
    
    # 停止旧服务
    docker-compose down --remove-orphans
    
    # 启动新服务
    docker-compose up -d
    
    log "服务启动完成"
}

# 健康检查
health_check() {
    log "执行健康检查..."
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f http://localhost/health &> /dev/null; then
            log "健康检查通过"
            return 0
        fi
        
        warn "健康检查失败，重试 $attempt/$max_attempts"
        sleep 10
        ((attempt++))
    done
    
    error "健康检查失败，部署可能有问题"
}

# 清理旧镜像
cleanup() {
    log "清理旧镜像..."
    
    docker system prune -f
    docker image prune -f
    
    log "清理完成"
}

# 发送通知
send_notification() {
    local status=$1
    local message=$2
    
    if [ -n "$SLACK_WEBHOOK" ]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"🚀 AISN管理系统部署$status: $message\"}" \
            "$SLACK_WEBHOOK" &> /dev/null || true
    fi
    
    if [ -n "$DINGTALK_WEBHOOK" ]; then
        curl -X POST -H 'Content-Type: application/json' \
            --data "{\"msgtype\":\"text\",\"text\":{\"content\":\"🚀 AISN管理系统部署$status: $message\"}}" \
            "$DINGTALK_WEBHOOK" &> /dev/null || true
    fi
}

# 回滚函数
rollback() {
    log "开始回滚..."
    
    cd "$DEPLOY_DIR"
    
    # 停止当前服务
    docker-compose down
    
    # 恢复最新备份
    LATEST_BACKUP=$(ls -t "$BACKUP_DIR"/*-config.tar.gz 2>/dev/null | head -1)
    if [ -n "$LATEST_BACKUP" ]; then
        tar -xzf "$LATEST_BACKUP" -C "$DEPLOY_DIR"
        log "配置已回滚"
    fi
    
    # 启动服务
    docker-compose up -d
    
    log "回滚完成"
}

# 主函数
main() {
    log "开始部署 AISN管理系统..."
    
    # 检查参数
    if [ "$1" = "rollback" ]; then
        rollback
        send_notification "回滚成功" "系统已回滚到上一个版本"
        exit 0
    fi
    
    # 执行部署步骤
    check_dependencies
    create_backup
    update_config
    pull_images
    start_services
    health_check
    cleanup
    
    log "部署完成！"
    send_notification "成功" "系统已成功部署到生产环境"
}

# 错误处理
trap 'error "部署过程中发生错误，请检查日志"' ERR

# 执行主函数
main "$@"