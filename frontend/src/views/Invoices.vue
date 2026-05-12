<template>
  <div>
    <el-card style="margin-bottom: 20px">
      <el-form :inline="true" :model="filters">
        <el-form-item label="发票类型">
          <el-select v-model="filters.type" placeholder="请选择" clearable style="width: 150px">
            <el-option label="电子发票" value="电子发票" />
            <el-option label="电子专票" value="电子专票" />
            <el-option label="电子普票" value="电子普票" />
            <el-option label="财政电子票据" value="财政电子票据" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input v-model="filters.search" placeholder="代码/号码/销售方" clearable style="width: 200px" />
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
          <span>发票列表</span>
          <div>
            <el-button type="primary" @click="showUploadDialog">上传发票</el-button>
            <el-button type="success" @click="showAddDialog">手动录入</el-button>
          </div>
        </div>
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
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="editInvoice(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteInvoice(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="addDialogVisible" :title="editingInvoice ? '编辑发票' : '手动录入发票'" width="800px">
      <el-form :model="form" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票类型">
              <el-select v-model="form.invoice_type" style="width: 100%">
                <el-option label="电子发票" value="电子发票" />
                <el-option label="电子专票" value="电子专票" />
                <el-option label="电子普票" value="电子普票" />
                <el-option label="财政电子票据" value="财政电子票据" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开票日期">
              <el-date-picker v-model="form.invoice_date" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票代码">
              <el-input v-model="form.invoice_code" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发票号码">
              <el-input v-model="form.invoice_number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">销售方信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名称">
              <el-input v-model="form.seller_name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="税号">
              <el-input v-model="form.seller_tax_number" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">金额信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="金额">
              <el-input-number v-model="form.amount" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="税额">
              <el-input-number v-model="form.tax_amount" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="价税合计">
              <el-input-number v-model="form.total_amount" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">分类信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="部门">
              <el-input v-model="form.department" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目">
              <el-input v-model="form.project" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="标签">
              <el-input v-model="tagsInput" placeholder="多个标签用逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveInvoice">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="uploadDialogVisible" title="上传发票文件" width="500px">
      <el-upload
        class="upload-demo"
        action="/api/invoices/upload"
        :on-success="handleUploadSuccess"
        :before-upload="beforeUpload"
      >
        <el-button type="primary">点击上传</el-button>
        <template #tip>
          <div class="el-upload__tip">
            支持 PDF、OFD 格式文件上传
          </div>
        </template>
      </el-upload>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

const invoices = ref([])
const filters = ref({ type: '', search: '' })
const addDialogVisible = ref(false)
const uploadDialogVisible = ref(false)
const editingInvoice = ref(null)
const form = ref({})
const tagsInput = ref('')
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
    const res = await axios.get('/api/invoices', { params: filters.value })
    invoices.value = res.data
  } catch (error) {
    ElMessage.error('获取发票列表失败')
  }
}

const resetFilters = () => {
  filters.value = { type: '', search: '' }
  fetchInvoices()
}

const showAddDialog = () => {
  editingInvoice.value = null
  form.value = {
    invoice_type: '电子发票',
    amount: 0,
    tax_amount: 0,
    total_amount: 0,
    status: 'unverified'
  }
  tagsInput.value = ''
  addDialogVisible.value = true
}

const editInvoice = (row) => {
  editingInvoice.value = row
  form.value = { ...row }
  tagsInput.value = row.tags ? JSON.parse(row.tags).join(',') : ''
  addDialogVisible.value = true
}

const saveInvoice = async () => {
  try {
    if (tagsInput.value) {
      form.value.tags = tagsInput.value.split(',').map(t => t.trim()).filter(t => t)
    }
    if (editingInvoice.value) {
      await axios.put(`/api/invoices/${editingInvoice.value.id}`, form.value)
      ElMessage.success('更新成功')
    } else {
      await axios.post('/api/invoices', form.value)
      ElMessage.success('添加成功')
    }
    addDialogVisible.value = false
    fetchInvoices()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

const deleteInvoice = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这张发票吗？', '提示', { type: 'warning' })
    await axios.delete(`/api/invoices/${row.id}`)
    ElMessage.success('删除成功')
    fetchInvoices()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const showUploadDialog = () => {
  uploadDialogVisible.value = true
}

const handleUploadSuccess = (response) => {
  ElMessage.success('上传成功')
  uploadDialogVisible.value = false
  fetchInvoices()
}

const beforeUpload = (file) => {
  const isPDF = file.type === 'application/pdf'
  const isOFD = file.name.toLowerCase().endsWith('.ofd')
  if (!isPDF && !isOFD) {
    ElMessage.error('只支持 PDF 或 OFD 格式文件')
    return false
  }
  return true
}

const handleSelectionChange = (selection) => {
  selectedRows.value = selection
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
