<script setup>
const api = useApi()
const { error, run } = useAction()
const products = ref([])
const rates = ref(null)

onMounted(() => run(async () => {
  [products.value, rates.value] = await Promise.all([api('/shop/products'), api('/shop/rates')])
}))
</script>

<template>
  <section class="hero">
    <h1>خرید گیفت کارت و کارت اعتباری</h1>
    <p>پرداخت تومانی، قیمت به‌روز و تحویل سریع.</p>
    <NuxtLink to="/products" class="btn accent">مشاهده محصولات</NuxtLink>
    <p v-if="rates">نرخ دلار امروز سایت: {{ toman(rates.usdRate) }}</p>
  </section>

  <h2>محصولات</h2>
  <p v-if="error" class="error">{{ error }}</p>
  <div class="grid">
    <ProductCard v-for="p in products" :key="p.id" :product="p" />
  </div>

  <h2>چطور خرید کنم؟</h2>
  <div class="grid">
    <div class="card"><strong>۱. ثبت‌نام</strong><p class="muted">حساب کاربری بساز.</p></div>
    <div class="card"><strong>۲. انتخاب محصول</strong><p class="muted">مبلغ موردنظر را انتخاب کن.</p></div>
    <div class="card"><strong>۳. پرداخت و تحویل</strong><p class="muted">کد در پنل کاربری نمایش داده می‌شود.</p></div>
  </div>
</template>
