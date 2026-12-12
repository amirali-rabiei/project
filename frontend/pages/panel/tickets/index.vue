<script setup>
definePageMeta({ middleware: 'auth' })
const api = useApi()
const { busy, error, run } = useAction()
const tickets = ref([])
const form = reactive({ subject: '', body: '' })

onMounted(() => run(async () => { tickets.value = await api('/tickets') }))

const create = () => run(async () => {
  const ticket = await api('/tickets', { method: 'POST', body: form })
  await navigateTo(`/panel/tickets/${ticket.id}`)
})
</script>

<template>
  <PanelTabs />
  <h1>پشتیبانی</h1>
  <form class="card form" @submit.prevent="create">
    <label>موضوع<input v-model="form.subject" required minlength="3"></label>
    <label>پیام<textarea v-model="form.body" rows="4" required minlength="3" /></label>
    <p v-if="error" class="error">{{ error }}</p>
    <button class="btn" :disabled="busy">ارسال تیکت</button>
  </form>

  <h2>تیکت‌های من</h2>
  <div class="grid">
    <NuxtLink v-for="t in tickets" :key="t.id" :to="`/panel/tickets/${t.id}`" class="card">
      <strong>{{ t.subject }}</strong>
      <p class="muted">{{ ticketStatus[t.status] }} — {{ faDate(t.createdAt) }}</p>
    </NuxtLink>
  </div>
</template>
