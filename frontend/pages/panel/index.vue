<script setup>
definePageMeta({ middleware: 'auth' })
const { user, fetchUser } = useAuth()
onMounted(fetchUser)
</script>

<template>
  <PanelTabs />
  <h1>سلام {{ user?.name }}</h1>
  <div class="grid">
    <div class="card"><p class="muted">موجودی کیف پول</p><p class="stat">{{ toman(user?.balance) }}</p></div>
    <div class="card"><p class="muted">ایمیل</p><p>{{ user?.email }}</p></div>
  </div>
</template>
