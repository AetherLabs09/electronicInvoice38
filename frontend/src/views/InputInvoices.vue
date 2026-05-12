<template>
  <div>
    <el-card style="margin-bottom: 20px">
      <el-form :inline="true" :model="filters">
        <el-form-item label="认证状态">
          <el-select v-model="filters.certification_status" placeholder="请选择" clearable style="width: 150px">
            <el-option label="未认证" value="uncertified" />
            <el-option label="已认证" value="certified" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchInvoices">查询</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <template #header>
        <div class="card-header">
          <span>进项发票列表</span>
        </div>
      </template>
      <el-table :data="invoices" border style="width: 100%">
        <el-table-column prop="invoice_code" label="发票代码" width="120" />
        <el-table-column prop="invoice_number" label="发票号码" width="120" />
        <el-table-column prop="invoice_date" label="开票日期" width="120" />
        <el-table-column prop="receive_date" label="收票日期" width="120" />
        <el-table-column prop="seller_name" label="销售方" show-overflow-tooltip />
        <el-table-column prop="total_amount" label="价税合计" width="120">
          <template #default="{ row }">{{ row.total_amount?.toFixed(2) || 0 }}元</template>
        </el-table-column>
        <el-table-column prop="deduction_amount" label="抵扣税额" width="120">
          <template #default="{ row }">{{ row.deduction_amount?.toFixed(2) || 0 }}元</template>
        </el-table-column>
        <el-table-column prop="certification_status" label="认证状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.certification_status === 'certified' ? 'success' : 'warning'">
              {{ row.certification_status === 'certified' ? '已认证' : '未认证' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="certifyInvoice(row)" v-if="row.certification_status !== 'certified'">认证</el-button>
            <el-button size="small" @click="editInvoice(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="编辑进项发票" width="800px">
      <el-form :model="form" label-width="120px">
        <el-form-item label="收票日期">
          <el-date-picker v-model="form.receive_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="抵扣税额">
          <el-input-number v-model="form.deduction_amount" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="认证状态">
          <el-select v-model="form.certification_status" style="width: 100%">
            <el-option label="未认证" value="uncertified" />
            <el-option label="已认证" value="certified" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveInvoice">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'

const invoices = ref([])
const filters = ref({ certification_status: '' })
const dialogVisible = ref(false)
const form = ref({})
const editingInvoice = ref(null)

const fetchInvoices = async () => {
  try {
    const res = await axios.get('/api/invoices', { params: filters.value })
    invoices.value = res.data
  } catch (error) {
    ElMessage.error('获取进项发票列表失败')
  }
}

const resetFilters = () => {
  filters.value = { certification_status: '' }
  fetchInvoices()
}

const certifyInvoice = async (row) => {
  try {
    await axios.put(`/api/invoices/${row.id}`, { ...row, certification_status: 'certified' })
    ElMessage.success('认证成功')
    fetchInvoices()
  } catch (error) {
    ElMessage.error('认证失败')
  }
}

const editInvoice = (row) => {
  editingInvoice.value = row
  form.value = { ...row }
  dialogVisible.value = true
}

const saveInvoice = async () => {
  try {
    await axios.put(`/api/invoices/${editingInvoice.value.id}`, form.value)
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchInvoices()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

onMounted(() => {
  fetchInvoices()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
