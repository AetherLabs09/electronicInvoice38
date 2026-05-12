<template>
  <div>
    <el-card style="margin-bottom: 20px">
      <template #header>
        <div class="card-header">
          <span>供应商列表</span>
          <el-button type="primary" @click="showAddDialog">添加供应商</el-button>
        </div>
      </template>
      <el-table :data="suppliers" border style="width: 100%">
        <el-table-column prop="name" label="供应商名称" width="200" />
        <el-table-column prop="tax_number" label="税号" width="180" />
        <el-table-column prop="total_invoiced" label="累计开票" width="120">
          <template #default="{ row }">{{ row.total_invoiced?.toFixed(2) || 0 }}元</template>
        </el-table-column>
        <el-table-column prop="total_paid" label="已付款" width="120">
          <template #default="{ row }">{{ row.total_paid?.toFixed(2) || 0 }}元</template>
        </el-table-column>
        <el-table-column prop="total_uninvoiced" label="未开票" width="120">
          <template #default="{ row }">{{ row.total_uninvoiced?.toFixed(2) || 0 }}元</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewInvoices(row)">查看发票</el-button>
            <el-button size="small" @click="editSupplier(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card v-if="selectedSupplier">
      <template #header>
        <span>{{ selectedSupplier.name }} - 发票明细</span>
      </template>
      <el-table :data="supplierInvoices" border style="width: 100%">
        <el-table-column prop="invoice_code" label="发票代码" width="120" />
        <el-table-column prop="invoice_number" label="发票号码" width="120" />
        <el-table-column prop="invoice_date" label="开票日期" width="120" />
        <el-table-column prop="total_amount" label="金额" width="120">
          <template #default="{ row }">{{ row.total_amount?.toFixed(2) || 0 }}元</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editingSupplier ? '编辑供应商' : '添加供应商'" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="供应商名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="税号">
          <el-input v-model="form.tax_number" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="form.address" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-divider content-position="left">财务数据</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="累计开票">
              <el-input-number v-model="form.total_invoiced" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="已付款">
              <el-input-number v-model="form.total_paid" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="未开票">
              <el-input-number v-model="form.total_uninvoiced" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSupplier">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'

const suppliers = ref([])
const supplierInvoices = ref([])
const selectedSupplier = ref(null)
const dialogVisible = ref(false)
const editingSupplier = ref(null)
const form = ref({})

const getStatusType = (status) => {
  const map = { verified: 'success', archived: 'info', unverified: 'warning' }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = { verified: '已验真', archived: '已归档', unverified: '未验真' }
  return map[status] || status
}

const fetchSuppliers = async () => {
  try {
    const res = await axios.get('/api/suppliers')
    suppliers.value = res.data
  } catch (error) {
    ElMessage.error('获取供应商列表失败')
  }
}

const showAddDialog = () => {
  editingSupplier.value = null
  form.value = {
    total_invoiced: 0,
    total_paid: 0,
    total_uninvoiced: 0
  }
  dialogVisible.value = true
}

const editSupplier = (row) => {
  editingSupplier.value = row
  form.value = { ...row }
  dialogVisible.value = true
}

const saveSupplier = async () => {
  try {
    if (editingSupplier.value) {
      await axios.put(`/api/suppliers/${editingSupplier.value.id}`, form.value)
      ElMessage.success('更新成功')
    } else {
      await axios.post('/api/suppliers', form.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    fetchSuppliers()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const viewInvoices = async (row) => {
  selectedSupplier.value = row
  try {
    const res = await axios.get(`/api/suppliers/${row.id}/invoices`)
    supplierInvoices.value = res.data
  } catch (error) {
    ElMessage.error('获取发票明细失败')
  }
}

onMounted(() => {
  fetchSuppliers()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
