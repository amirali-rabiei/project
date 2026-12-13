<script setup>
const { user, logout, fetchUser } = useAuth()
onMounted(fetchUser)

async function signOut() {
  logout()
  await navigateTo('/')
}
</script>

<template>
  <header class="header">
    <div class="container">
      <nav class="nav">
        <NuxtLink to="/" class="logo">نمونه‌کارت</NuxtLink>
        <NuxtLink to="/products">محصولات</NuxtLink>
        <NuxtLink v-if="user" to="/panel">پنل کاربری</NuxtLink>
        <NuxtLink v-if="user?.role === 'ADMIN'" to="/admin">مدیریت</NuxtLink>
      </nav>
      <div class="nav">
        <template v-if="user">
          <span class="muted">{{ user.name }}</span>
          <button class="btn light" @click="signOut">خروج</button>
        </template>
        <NuxtLink v-else to="/login" class="btn">ورود / ثبت‌نام</NuxtLink>
      </div>
    </div>
  </header>

  <main class="container page">
    <slot />
  </main>

  <footer class="footer">پروژه دانشگاهی — پرداخت‌ها آزمایشی هستند.</footer>
</template>
