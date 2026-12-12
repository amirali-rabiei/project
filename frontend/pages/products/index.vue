<script setup>
const api = useApi()
const { error, run } = useAction()
const categories = ref([])
const products = ref([])
const selected = ref('')
const search = ref('')

const filtered = computed(() =>
  products.value.filter(
    (p) => (!selected.value || p.category.slug === selected.value) && p.title.includes(search.value.trim())
  )
)

onMounted(() => run(async () => {
  [categories.value, products.value] = await Promise.all([api('/shop/categories'), api('/shop/products')])
}))
</script>

<template>
  <h1>محصولات</h1>
  <div class="tabs">
    <button class="chip" :class="{ active: !selected }" @click="selected = ''">همه</button>
    <button v-for="c in categories" :key="c.id" class="chip" :class="{ active: selected === c.slug }" @click="selected = c.slug">
      {{ c.title }}
    </button>
  </div>
  <input v-model="search" placeholder="جستجوی محصول">
  <p v-if="error" class="error">{{ error }}</p>
  <h2>{{ filtered.length.toLocaleString('fa-IR') }} محصول</h2>
  <div class="grid">
    <ProductCard v-for="p in filtered" :key="p.id" :product="p" />
  </div>
</template>
