<script setup>
defineProps({ product: { type: Object, required: true } })
</script>

<template>
  <NuxtLink :to="`/products/${product.slug}`" class="card">
    <div class="icon">{{ product.icon }}</div>
    <h3>{{ product.title }}</h3>
    <p class="muted">{{ product.category.title }}</p>
    <p v-if="product.variants.length">شروع از {{ toman(product.variants[0].price) }}</p>
    <p v-else class="muted">ناموجود</p>
  </NuxtLink>
</template>
