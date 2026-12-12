<script setup>
definePageMeta({ middleware: 'auth' })
const route = useRoute()
</script>

<template>
  <div>
    <PanelTabs />
    <TicketThread :id="route.params.id" />
  </div>
</template>
