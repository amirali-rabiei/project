<script setup>
definePageMeta({ middleware: ['auth', 'admin'] })
const api = useApi()
const { busy, error, run } = useAction()
const products = ref([])
const categories = ref([])
const empty = { id: null, title: '', slug: '', description: '', icon: '🎁', categoryId: null, active: true }
const form = reactive({ ...empty })
const variant = reactive({ productId: null, title: '', usd: 10 })
const codes = reactive({ variantId: null, text: '' })

async function load() {
  [products.value, categories.value] = await Promise.all([api('/admin/products'), api('/shop/categories')])
}
onMounted(() => run(load))

function edit(p) {
  for (const key in empty) form[key] = p[key]
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const save = () => run(async () => {
  const url = form.id ? `/admin/products/${form.id}` : '/admin/products'
  await api(url, { method: form.id ? 'PUT' : 'POST', body: form })
  Object.assign(form, empty)
  await load()
})

const addVariant = () => run(async () => {
  await api(`/admin/products/${variant.productId}/variants`, {
    method: 'POST',
    body: { title: variant.title, usdCents: Math.round(variant.usd * 100) },
  })
  variant.title = ''
  await load()
})

const toggleVariant = (v) => run(async () => {
  await api(`/admin/variants/${v.id}`, { method: 'PATCH', body: { active: !v.active } })
  await load()
})

const addCodes = () => run(async () => {
  await api(`/admin/variants/${codes.variantId}/codes`, { method: 'POST', body: { codes: codes.text } })
  codes.text = ''
  await load()
})
</script>

<template>
  <AdminTabs />
  <h1>محصولات</h1>
  <p v-if="error" class="error">{{ error }}</p>

  <form class="card form" @submit.prevent="save">
    <strong>{{ form.id ? 'ویرایش محصول' : 'محصول جدید' }}</strong>
    <label>عنوان<input v-model="form.title" required></label>
    <label>آدرس انگلیسی (slug)<input v-model="form.slug" required dir="ltr"></label>
    <label>توضیحات<textarea v-model="form.description" required /></label>
    <label>آیکون (ایموجی)<input v-model="form.icon"></label>
    <label>دسته‌بندی
      <select v-model="form.categoryId" required>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.title }}</option>
      </select>
    </label>
    <label class="row"><input v-model="form.active" type="checkbox"> فعال</label>
    <div class="row">
      <button class="btn" :disabled="busy">ذخیره</button>
      <button type="button" class="btn light" @click="Object.assign(form, empty)">پاک کردن فرم</button>
    </div>
  </form>

  <h2>افزودن مبلغ</h2>
  <form class="card form" @submit.prevent="addVariant">
    <label>محصول
      <select v-model="variant.productId" required>
        <option v-for="p in products" :key="p.id" :value="p.id">{{ p.title }}</option>
      </select>
    </label>
    <label>عنوان مبلغ<input v-model="variant.title" required placeholder="۱۰ دلاری"></label>
    <label>قیمت (دلار)<input v-model.number="variant.usd" type="number" min="1" step="0.01" required></label>
    <button class="btn" :disabled="busy">افزودن</button>
  </form>

  <h2>افزودن کد گیفت کارت</h2>
  <form class="card form" @submit.prevent="addCodes">
    <label>مبلغ
      <select v-model="codes.variantId" required>
        <template v-for="p in products" :key="p.id">
          <option v-for="v in p.variants" :key="v.id" :value="v.id">{{ p.title }} — {{ v.title }}</option>
        </template>
      </select>
    </label>
    <label>کدها (هر خط یک کد)<textarea v-model="codes.text" rows="4" required dir="ltr" /></label>
    <button class="btn" :disabled="busy">ثبت کدها</button>
  </form>

  <h2>لیست</h2>
  <div class="grid">
    <div v-for="p in products" :key="p.id" class="card">
      <strong>{{ p.icon }} {{ p.title }}</strong>
      <p class="muted">{{ p.category.title }} — {{ p.active ? 'فعال' : 'غیرفعال' }}</p>
      <p v-for="v in p.variants" :key="v.id" class="row">
        <span>{{ v.title }} (کد موجود: {{ v._count.codes }})</span>
        <button class="chip" :class="{ active: v.active }" @click="toggleVariant(v)">{{ v.active ? 'فعال' : 'غیرفعال' }}</button>
      </p>
      <button class="btn light" @click="edit(p)">ویرایش</button>
    </div>
  </div>
</template>
