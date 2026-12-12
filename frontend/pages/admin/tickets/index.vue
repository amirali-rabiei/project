<script setup>
definePageMeta({ middleware: ['auth', 'admin'] })
const api = useApi()
const { error, run } = useAction()
const tickets = ref([])
onMounted(() => run(async () => { tickets.value = await api('/admin/tickets') }))
</script>

<template>
  <AdminTabs />
  <h1>تیکت‌ها</h1>
  <p v-if="error" class="error">{{ error }}</p>
  <div class="grid">
    <NuxtLink v-for="t in tickets" :key="t.id" :to="`/admin/tickets/${t.id}`" class="card">
      <strong>{{ t.subject }}</strong>
      <p class="muted">{{ t.user.name }} — {{ ticketStatus[t.status] }}</p>
    </NuxtLink>
  </div>
</template>
