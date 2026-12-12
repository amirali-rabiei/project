<script setup>
definePageMeta({ middleware: ['auth', 'admin'] })
const api = useApi()
const { error, run } = useAction()
const stats = ref(null)
onMounted(() => run(async () => { stats.value = await api('/admin/stats') }))
</script>

<template>
  <AdminTabs />
  <h1>داشبورد مدیر</h1>
  <p v-if="error" class="error">{{ error }}</p>
  <div v-if="stats" class="grid">
    <div class="card"><p class="muted">کاربران</p><p class="stat">{{ stats.users }}</p></div>
    <div class="card"><p class="muted">کل سفارش‌ها</p><p class="stat">{{ stats.orders }}</p></div>
    <div class="card"><p class="muted">منتظر تحویل</p><p class="stat">{{ stats.waiting }}</p></div>
    <div class="card"><p class="muted">تیکت باز</p><p class="stat">{{ stats.openTickets }}</p></div>
    <div class="card"><p class="muted">مجموع فروش</p><p class="stat">{{ toman(stats.sales) }}</p></div>
  </div>
</template>
