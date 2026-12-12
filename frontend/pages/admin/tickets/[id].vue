<script setup>
definePageMeta({ middleware: ['auth', 'admin'] })
const route = useRoute()
</script>

<template>
  <div>
    <AdminTabs />
    <TicketThread :id="route.params.id" />
  </div>
</template>
