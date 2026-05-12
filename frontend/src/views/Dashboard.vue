<template>
  <div>
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6">
        <el-card>
          <el-statistic title="发票总数" :value="stats.total_invoices || 0">
            <template #suffix>张</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="已验真" :value="stats.verified_invoices || 0">
            <template #suffix>张</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="总金额" :value="stats.total_amount || 0" :precision="2">
            <template #suffix>元</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="抵扣税额" :value="stats.total_deduction || 0" :precision="2">
            <template #suffix>元</template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>
    <el-card>
      <template #header>
        <div class="card-header">
          <span>最近发票</span>
          <el-button type="primary" size="small" @click="$router.push('/invoices')">查看全部</el-button>
        </div>
      </template>
      <el-table :data="recentInvoices" border style="width: 100%">
        <el-table-column prop="invoice_code" label="发票代码" width="120" />
        <el-table-column prop="invoice_number" label="发票号码" width="120" />
        <el-table-column prop="invoice_type" label="发票类型" width="120" />
        <el-table-column prop="seller_name" label="销售方" show-overflow-tooltip />
        <el-table-column prop="total_amount" label="价税合计" width="120">
          <template #default="{ row }">{{ row.total_amount?.toFixed(2) || 0 }}元</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const stats = ref({})
const recentInvoices = ref([])

const getStatusType = (status) => {
  const map = { verified: 'success', archived: 'info', unverified: 'warning' }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = { verified: '已验真', archived: '已归档', unverified: '未验真' }
  return map[status] || status
}

const fetchData = async () => {
  try {
    const [statsRes, invoicesRes] = await Promise.all([
      axios.get('/api/stats'),
      axios.get('/api/invoices')
    ])
    stats.value = statsRes.data
    recentInvoices.value = invoicesRes.data.slice(0, 10)
  } catch (error) {
    console.error('Failed to fetch data:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
