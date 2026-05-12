<template>
  <div>
    <el-card style="margin-bottom: 20px">
      <template #header>
        <span>批量操作</span>
      </template>
      <el-space>
        <el-button type="primary" @click="batchAction('verify')" :disabled="selectedRows.length === 0">
          <el-icon><Select /></el-icon>批量验真
        </el-button>
        <el-button type="success" @click="batchAction('archive')" :disabled="selectedRows.length === 0">
          <el-icon><FolderChecked /></el-icon>批量归档
        </el-button>
        <el-button type="danger" @click="batchAction('delete')" :disabled="selectedRows.length === 0">
          <el-icon><Delete /></el-icon>批量删除
        </el-button>
        <el-button type="info" @click="exportData" :disabled="invoices.length === 0">
          <el-icon><Download /></el-icon>导出台账
        </el-button>
      </el-space>
    </el-card>

    <el-card>
      <template #header>
        <span>发票列表（已选择 {{ selectedRows.length }} 张）</span>
      </template>
      <el-table :data="invoices" border style="width: 100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="invoice_code" label="发票代码" width="120" />
        <el-table-column prop="invoice_number" label="发票号码" width="120" />
        <el-table-column prop="invoice_date" label="开票日期" width="120" />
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
import { ElMessage, ElMessageBox } from 'element-plus'

const invoices = ref([])
const selectedRows = ref([])

const getStatusType = (status) => {
  const map = { verified: 'success', archived: 'info', unverified: 'warning' }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = { verified: '已验真', archived: '已归档', unverified: '未验真' }
  return map[status] || status
}

const fetchInvoices = async () => {
  try {
    const res = await axios.get('/api/invoices')
    invoices.value = res.data
  } catch (error) {
    ElMessage.error('获取发票列表失败')
  }
}

const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

const batchAction = async (action) => {
  const actionText = { verify: '验真', archive: '归档', delete: '删除' }
  try {
    await ElMessageBox.confirm(`确定要批量${actionText[action]}选中的 ${selectedRows.value.length} 张发票吗？`, '提示', { type: 'warning' })
    await axios.post('/api/invoices/batch', {
      invoices: selectedRows.value.map(r => r.id),
      action
    })
    ElMessage.success(`批量${actionText[action]}成功`)
    fetchInvoices()
    selectedRows.value = []
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const exportData = () => {
  const headers = ['发票代码', '发票号码', '开票日期', '发票类型', '销售方', '价税合计', '状态']
  const csvContent = [
    headers.join(','),
    ...invoices.value.map(row => [
      row.invoice_code,
      row.invoice_number,
      row.invoice_date,
      row.invoice_type,
      `"${row.seller_name || ''}"`,
      row.total_amount?.toFixed(2) || 0,
      getStatusText(row.status)
    ].join(','))
  ].join('\n')

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `发票台账_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchInvoices()
})
</script>
