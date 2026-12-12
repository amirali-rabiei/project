<script setup>
definePageMeta({ middleware: ['auth', 'admin'] })
const api = useApi()
const { busy, error, run } = useAction()
const orders = ref([])

async function load() { orders.value = await api('/admin/orders') }
onMounted(() => run(load))

const deliver = (id) => {
  const delivery = window.prompt('کد یا اطلاعات تحویل:')
  if (!delivery) return
  run(async () => {
    await api(`/admin/orders/${id}/deliver`, { method: 'POST', body: { delivery } })
    await load()
  })
}

const refund = (id) => {
  if (!window.confirm('سفارش لغو و مبلغ به کیف پول برگردد؟')) return
  run(async () => {
    await api(`/admin/orders/${id}/refund`, { method: 'POST' })
    await load()
  })
}
</script>

<template>
  <AdminTabs />
  <h1>سفارش‌ها</h1>
  <p v-if="error" class="error">{{ error }}</p>
  <div class="table-wrap">
    <table>
      <thead><tr><th>شماره</th><th>کاربر</th><th>محصول</th><th>مبلغ</th><th>وضعیت</th><th>عملیات</th></tr></thead>
      <tbody>
        <tr v-for="o in orders" :key="o.id">
          <td>{{ o.id }}</td>
          <td>{{ o.user.name }}</td>
          <td>{{ o.variant.product.title }} — {{ o.variant.title }}</td>
          <td>{{ toman(o.amount) }}</td>
          <td>{{ orderStatus[o.status] }}</td>
          <td>
            <div v-if="o.status === 'PAID'" class="row">
              <button class="btn" :disabled="busy" @click="deliver(o.id)">تحویل</button>
              <button class="btn danger" :disabled="busy" @click="refund(o.id)">لغو</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
