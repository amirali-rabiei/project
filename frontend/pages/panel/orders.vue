<script setup>
definePageMeta({ middleware: 'auth' })
const api = useApi()
const { error, run } = useAction()
const orders = ref([])
onMounted(() => run(async () => { orders.value = await api('/orders') }))
</script>

<template>
  <PanelTabs />
  <h1>سفارش‌های من</h1>
  <p v-if="error" class="error">{{ error }}</p>
  <p v-if="!orders.length" class="muted">هنوز سفارشی ثبت نکرده‌ای.</p>
  <div v-else class="table-wrap">
    <table>
      <thead><tr><th>شماره</th><th>محصول</th><th>مبلغ</th><th>تاریخ</th><th>وضعیت</th><th>کد / اطلاعات</th></tr></thead>
      <tbody>
        <tr v-for="o in orders" :key="o.id">
          <td>{{ o.id }}</td>
          <td>{{ o.variant.product.title }} — {{ o.variant.title }}</td>
          <td>{{ toman(o.amount) }}</td>
          <td>{{ faDate(o.createdAt) }}</td>
          <td>{{ orderStatus[o.status] }}</td>
          <td><code v-if="o.delivery">{{ o.delivery }}</code><span v-else>—</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
