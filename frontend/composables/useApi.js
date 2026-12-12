// همه درخواست‌ها به بک‌اند از اینجا رد می‌شوند
export function useApi() {
  const { public: config } = useRuntimeConfig()
  const token = useState('token', () => localStorage.getItem('token'))

  return (url, options = {}) =>
    $fetch(url, {
      baseURL: config.apiBase,
      headers: token.value ? { Authorization: `Bearer ${token.value}` } : {},
      ...options,
    })
}
