// بعد از middleware auth اجرا می‌شود. امنیت اصلی سمت سرور است.
export default defineNuxtRouteMiddleware(() => {
  const { user } = useAuth()
  if (user.value?.role !== 'ADMIN') return navigateTo('/')
})
