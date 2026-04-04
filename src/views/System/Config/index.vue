<template>
  <div class="config-page">
    <div class="page-header">
      <h1>系统配置</h1>
      <el-button type="primary">保存配置</el-button>
    </div>
    
    <el-card>
      <el-form label-width="120px">
        <el-form-item label="系统名称">
          <el-input value="AISN管理后台" />
        </el-form-item>
        <el-form-item label="系统描述">
          <el-input type="textarea" value="职业测评小程序管理系统" />
        </el-form-item>
        <el-form-item label="维护模式">
          <el-switch />
        </el-form-item>
        <el-form-item label="允许注册">
          <el-switch />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 系统配置页面
</script>

<style scoped>
.config-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}
</style>