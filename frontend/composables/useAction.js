// اجرای یک عملیات همراه با حالت «در حال انجام» و نمایش خطا
export function useAction() {
  const busy = ref(false)
  const error = ref('')

  async function run(fn) {
    busy.value = true
    error.value = ''
    try {
      await fn()
    } catch (e) {
      error.value = e.data?.message || 'ارتباط با سرور برقرار نشد'
    } finally {
      busy.value = false
    }
  }

  return { busy, error, run }
}
