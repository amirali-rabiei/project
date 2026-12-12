<script setup>
const route = useRoute()
const api = useApi()
const { setSession } = useAuth()
const { busy, error, run } = useAction()
const isRegister = ref(false)
const form = reactive({ name: '', email: '', password: '' })

const submit = () => run(async () => {
  const url = isRegister.value ? '/auth/register' : '/auth/login'
  setSession(await api(url, { method: 'POST', body: form }))

  // فقط مسیر داخلی سایت پذیرفته می‌شود
  const next = String(route.query.next || '')
  await navigateTo(next.startsWith('/') && !next.startsWith('//') ? next : '/panel')
})
</script>

<template>
  <form class="card form narrow" @submit.prevent="submit">
    <h1>{{ isRegister ? 'ثبت‌نام' : 'ورود' }}</h1>
    <label v-if="isRegister">نام<input v-model="form.name" required minlength="2"></label>
    <label>ایمیل<input v-model="form.email" type="email" required dir="ltr"></label>
    <label>رمز عبور<input v-model="form.password" type="password" required :minlength="isRegister ? 8 : 1" dir="ltr"></label>
    <p v-if="error" class="error">{{ error }}</p>
    <button class="btn" :disabled="busy">{{ isRegister ? 'ساخت حساب' : 'ورود' }}</button>
    <button type="button" class="btn light" @click="isRegister = !isRegister">
      {{ isRegister ? 'حساب دارم' : 'حساب ندارم' }}
    </button>
  </form>
</template>
