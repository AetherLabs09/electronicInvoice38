<template>
  <el-container style="height: 100vh">
    <el-aside width="220px" style="background-color: #001529">
      <div style="padding: 20px; color: white; font-size: 18px; font-weight: bold; text-align: center">
        电子发票管理系统
      </div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="#001529"
        text-color="#fff"
        active-text-color="#1890ff"
      >
        <el-menu-item index="/">
          <el-icon><DataLine /></el-icon>
          <span>数据概览</span>
        </el-menu-item>
        <el-menu-item index="/invoices">
          <el-icon><Document /></el-icon>
          <span>发票归集管理</span>
        </el-menu-item>
        <el-menu-item index="/input-invoices">
          <el-icon><Tickets /></el-icon>
          <span>进项发票管理</span>
        </el-menu-item>
        <el-menu-item index="/suppliers">
          <el-icon><OfficeBuilding /></el-icon>
          <span>供应商对账</span>
        </el-menu-item>
        <el-menu-item index="/batch">
          <el-icon><Files /></el-icon>
          <span>批量处理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header style="background-color: white; border-bottom: 1px solid #e6e6e6; display: flex; align-items: center; justify-content: space-between">
        <span style="font-size: 16px; font-weight: 500">{{ $route.meta.title || '电子发票管理系统' }}</span>
        <span>欢迎使用</span>
      </el-header>
      <el-main style="background-color: #f0f2f5">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>
