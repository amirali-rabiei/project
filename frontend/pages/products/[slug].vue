<script setup>
const route = useRoute()
const api = useApi()
const { user, fetchUser } = useAuth()
const { busy, error, run } = useAction()
const product = ref(null)
const variantId = ref(null)

const variant = computed(() => product.value?.variants.find((v) => v.id === variantId.value))

onMounted(() => run(async () => {
  product.value = await api(`/shop/products/${route.params.slug}`)
  variantId.value = product.value.variants[0]?.id ?? null
}))

const buy = (method) => run(async () => {
  if (!user.value) return navigateTo({ path: '/login', query: { next: route.fullPath } })

  const res = await api('/orders', { method: 'POST', body: { variantId: variantId.value, method } })
  if (res.paymentToken) return navigateTo(`/gateway/${res.paymentToken}`)

  await fetchUser()
  return navigateTo('/panel/orders')
})
</script>

<template>
  <p v-if="error" class="error">{{ error }}</p>
  <div v-if="product" class="card">
    <div class="icon">{{ product.icon }}</div>
    <h1>{{ product.title }}</h1>
    <p class="muted">{{ product.description }}</p>

    <h2>انتخاب مبلغ</h2>
    <div class="row">
      <button v-for="v in product.variants" :key="v.id" class="chip" :class="{ active: v.id === variantId }" @click="variantId = v.id">
        {{ v.title }}
      </button>
    </div>

    <template v-if="variant">
      <p class="stat">{{ toman(variant.price) }}</p>
      <div class="row">
        <button class="btn" :disabled="busy" @click="buy('gateway')">پرداخت از درگاه</button>
        <button class="btn light" :disabled="busy" @click="buy('wallet')">پرداخت از کیف پول</button>
      </div>
    </template>
    <p v-else class="muted">فعلا موجود نیست.</p>
  </div>
</template>
