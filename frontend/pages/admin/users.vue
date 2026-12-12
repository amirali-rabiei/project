<script setup>
definePageMeta({ middleware: ['auth', 'admin'] })
const api = useApi()
const { error, run } = useAction()
const users = ref([])
onMounted(() => run(async () => { users.value = await api('/admin/users') }))
</script>

<template>
  <AdminTabs />
  <h1>کاربران</h1>
  <p v-if="error" class="error">{{ error }}</p>
  <div class="table-wrap">
    <table>
      <thead><tr><th>نام</th><th>ایمیل</th><th>نقش</th><th>موجودی</th><th>تاریخ عضویت</th></tr></thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td>{{ u.name }}</td>
          <td>{{ u.email }}</td>
          <td>{{ u.role === 'ADMIN' ? 'مدیر' : 'کاربر' }}</td>
          <td>{{ toman(u.balance) }}</td>
          <td>{{ faDate(u.createdAt) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
