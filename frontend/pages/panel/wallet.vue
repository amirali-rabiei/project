<script setup>
definePageMeta({ middleware: 'auth' })
const api = useApi()
const { busy, error, run } = useAction()
const wallet = ref({ balance: 0, transactions: [] })
const amount = ref(100000)

onMounted(() => run(async () => { wallet.value = await api('/wallet') }))

const charge = () => run(async () => {
  const res = await api('/wallet/charge', { method: 'POST', body: { amount: amount.value } })
  await navigateTo(`/gateway/${res.paymentToken}`)
})
</script>

<template>
  <PanelTabs />
  <h1>کیف پول</h1>
  <p class="stat">{{ toman(wallet.balance) }}</p>
  <form class="card form" @submit.prevent="charge">
    <label>مبلغ شارژ (تومان)<input v-model.number="amount" type="number" min="10000" max="100000000" required></label>
    <button class="btn" :disabled="busy">شارژ کیف پول</button>
    <p v-if="error" class="error">{{ error }}</p>
  </form>

  <h2>تراکنش‌ها</h2>
  <div class="table-wrap">
    <table>
      <thead><tr><th>تاریخ</th><th>شرح</th><th>مبلغ</th></tr></thead>
      <tbody>
        <tr v-for="t in wallet.transactions" :key="t.id">
          <td>{{ faDate(t.createdAt) }}</td>
          <td>{{ t.description }}</td>
          <td :class="t.amount > 0 ? 'success' : 'error'">{{ t.amount > 0 ? 'واریز' : 'برداشت' }} {{ toman(Math.abs(t.amount)) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
