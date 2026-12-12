<script setup>
// گفتگوی تیکت؛ در پنل کاربر و مدیر مشترک است
const props = defineProps({ id: { type: [String, Number], required: true } })

const api = useApi()
const { busy, error, run } = useAction()
const ticket = ref(null)
const body = ref('')

const load = () => run(async () => { ticket.value = await api(`/tickets/${props.id}`) })

const send = () => run(async () => {
  ticket.value = await api(`/tickets/${props.id}/messages`, { method: 'POST', body: { body: body.value } })
  body.value = ''
})

const close = () => run(async () => {
  await api(`/tickets/${props.id}/close`, { method: 'POST' })
  ticket.value.status = 'CLOSED'
})

onMounted(load)
</script>

<template>
  <p v-if="error" class="error">{{ error }}</p>
  <div v-if="ticket">
    <h1>{{ ticket.subject }}</h1>
    <p class="muted">{{ ticket.user.name }} — {{ ticketStatus[ticket.status] }}</p>

    <div v-for="m in ticket.messages" :key="m.id" class="card message" :class="{ admin: m.isAdmin }">
      <strong>{{ m.isAdmin ? 'پشتیبانی' : ticket.user.name }}</strong>
      <p>{{ m.body }}</p>
    </div>

    <form v-if="ticket.status !== 'CLOSED'" class="form" @submit.prevent="send">
      <textarea v-model="body" rows="4" placeholder="پاسخ شما" required />
      <div class="row">
        <button class="btn" :disabled="busy">ارسال</button>
        <button type="button" class="btn light" :disabled="busy" @click="close">بستن تیکت</button>
      </div>
    </form>
  </div>
</template>
