import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Invoices from '../views/Invoices.vue'
import InputInvoices from '../views/InputInvoices.vue'
import Suppliers from '../views/Suppliers.vue'
import Batch from '../views/Batch.vue'

const routes = [
  { path: '/', component: Dashboard, meta: { title: '数据概览' } },
  { path: '/invoices', component: Invoices, meta: { title: '发票归集管理' } },
  { path: '/input-invoices', component: InputInvoices, meta: { title: '进项发票管理' } },
  { path: '/suppliers', component: Suppliers, meta: { title: '供应商对账' } },
  { path: '/batch', component: Batch, meta: { title: '批量处理' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
