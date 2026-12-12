<script setup>
definePageMeta({ middleware: 'auth' })

const route = useRoute()
const api = useApi()
const { fetchUser } = useAuth()
const { busy, error, run } = useAction()
const payment = ref(null)
const url = `/payments/${route.params.token}`

onMounted(() => run(async () => { payment.value = await api(url) }))

const finish = (success) => run(async () => {
  const res = await api(url, { method: 'POST', body: { success } })
  await fetchUser()
  await navigateTo(res.orderId ? '/panel/orders' : '/panel/wallet')
})
</script>

<template>
  <div class="card form narrow">
    <h1>درگاه پرداخت آزمایشی</h1>
    <p class="muted">هیچ پولی جابه‌جا نمی‌شود و اطلاعات کارت لازم نیست.</p>
    <p v-if="error" class="error">{{ error }}</p>
    <template v-if="payment">
      <p class="stat">{{ toman(payment.amount) }}</p>
      <template v-if="payment.status === 'PENDING'">
        <button class="btn" :disabled="busy" @click="finish(true)">پرداخت موفق</button>
        <button class="btn danger" :disabled="busy" @click="finish(false)">انصراف</button>
      </template>
      <p v-else>این پرداخت قبلا پردازش شده است.</p>
    </template>
  </div>
</template>
