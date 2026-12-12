<script setup>
definePageMeta({ middleware: ['auth', 'admin'] })
const api = useApi()
const { busy, error, run } = useAction()
const form = reactive({ usdRate: 0, feePercent: 0 })
const saved = ref(false)

onMounted(() => run(async () => { Object.assign(form, await api('/shop/rates')) }))

const save = () => run(async () => {
  saved.value = false
  Object.assign(form, await api('/admin/settings', { method: 'PUT', body: form }))
  saved.value = true
})
</script>

<template>
  <AdminTabs />
  <form class="card form narrow" @submit.prevent="save">
    <h1>نرخ و کارمزد</h1>
    <label>نرخ دلار (تومان)<input v-model.number="form.usdRate" type="number" min="1000" required></label>
    <label>کارمزد (درصد)<input v-model.number="form.feePercent" type="number" min="0" max="100" step="0.1" required></label>
    <button class="btn" :disabled="busy">ذخیره</button>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="saved" class="success">ذخیره شد.</p>
  </form>
</template>
